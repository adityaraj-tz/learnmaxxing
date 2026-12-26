-- Schema per docs/specs/01-data-model-and-security.md (tables only; policies are in the next migration, RLS is enabled at the end).

create function public.question_options_valid(opts text[]) returns boolean
language sql immutable as $$
  select array_ndims(opts) = 1 and array_lower(opts, 1) = 1 and cardinality(opts) = 4
    and not exists (select 1 from unnest(opts) o where char_length(o) > 200 or char_length(btrim(o)) < 1)
    and (select count(distinct lower(btrim(o))) from unnest(opts) o) = 4
$$;

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 60 and name = btrim(name)),
  owner_id uuid references auth.users (id) on delete cascade,
  icon text not null default 'book'
);
create unique index topics_general_name_uq on public.topics (lower(name)) where owner_id is null;
create unique index topics_private_name_uq on public.topics (owner_id, lower(name)) where owner_id is not null;

create function public.topics_private_name_check() returns trigger
language plpgsql as $$
begin
  if new.owner_id is not null and exists (
    select 1 from public.topics t where t.owner_id is null and lower(btrim(t.name)) = lower(btrim(new.name))
  ) then
    raise exception 'topic_name_taken_by_general';
  end if;
  return new;
end $$;
create trigger topics_private_name_check before insert or update on public.topics
  for each row execute function public.topics_private_name_check();

create table public.question_sets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  topic_id uuid not null references public.topics (id) on delete cascade,
  owner_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) <= 100 and char_length(btrim(name)) >= 1),
  is_general boolean not null default false,
  origin text not null check (origin in ('manual', 'csv', 'ai')),
  updated_at timestamptz not null default now()
);
create trigger question_sets_updated_at before update on public.question_sets
  for each row execute function public.set_updated_at();

create function public.question_sets_general_check() returns trigger
language plpgsql as $$
begin
  if new.is_general and exists (
    select 1 from public.topics t where t.id = new.topic_id and t.owner_id is not null
  ) then
    raise exception 'general_set_needs_general_topic';
  end if;
  return new;
end $$;
create trigger question_sets_general_check before insert or update on public.question_sets
  for each row execute function public.question_sets_general_check();

-- set_null on question_sets.owner_id keeps general sets; private ones are deleted here.
create function public.delete_private_sets_before_user_delete() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.question_sets where owner_id = old.id and not is_general;
  return old;
end $$;
create trigger delete_private_sets_before_user_delete before delete on auth.users
  for each row execute function public.delete_private_sets_before_user_delete();

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  set_id uuid not null references public.question_sets (id) on delete cascade,
  position int not null,
  text text not null check (char_length(text) <= 500 and char_length(btrim(text)) >= 1),
  options text[] not null check (public.question_options_valid(options)),
  correct_index smallint not null check (correct_index between 0 and 3),
  explanation text check (char_length(explanation) <= 1000),
  source_quote text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);
create trigger questions_updated_at before update on public.questions
  for each row execute function public.set_updated_at();

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  set_id uuid references public.question_sets (id) on delete set null,
  storage_path text,
  filename text,
  mime_type text,
  status text not null default 'uploaded' check (status in ('uploaded', 'generating', 'done', 'failed')),
  error text,
  settings jsonb,
  quota_counted_at timestamptz,
  generating_started_at timestamptz,
  input_tokens int,
  output_tokens int,
  generated_count int
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  code text not null unique check (code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$'),
  host_id uuid references auth.users (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  set_ids uuid[] not null default '{}',
  question_count int not null,
  time_per_question_sec smallint not null default 20 check (time_per_question_sec between 5 and 120),
  status text not null default 'lobby' check (status in ('lobby', 'starting', 'question', 'reveal', 'finished')),
  current_index int,
  phase_started_at timestamptz,
  phase_deadline timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  last_activity_at timestamptz not null default now()
);

create table public.game_questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  game_id uuid not null references public.games (id) on delete cascade,
  index int not null,
  text text not null check (char_length(text) <= 500 and char_length(btrim(text)) >= 1),
  options text[] not null check (public.question_options_valid(options)),
  correct_index smallint not null check (correct_index between 0 and 3),
  explanation text,
  source_question_id uuid,
  unique (game_id, index)
);

create table public.game_players (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  game_id uuid not null references public.games (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 20 and nickname = btrim(nickname)),
  avatar text not null check (avatar ~ '^[0-7]-[0-7]-[0-7]$'),
  joined_at_index int not null default 0,
  score int not null default 0,
  correct_count int not null default 0,
  total_response_ms int not null default 0,
  joined_at timestamptz not null default now(),
  unique (game_id, user_id)
);
create unique index game_players_nick_uq on public.game_players (game_id, lower(nickname));

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  game_id uuid not null references public.games (id) on delete cascade,
  player_id uuid not null references public.game_players (id) on delete cascade,
  question_index int not null,
  choice_index smallint not null check (choice_index between 0 and 3),
  is_correct boolean not null,
  response_ms int not null,
  points int not null default 0,
  answered_at timestamptz not null default now(),
  unique (player_id, question_index)
);

alter table public.topics enable row level security;
alter table public.question_sets enable row level security;
alter table public.questions enable row level security;
alter table public.documents enable row level security;
alter table public.games enable row level security;
alter table public.game_questions enable row level security;
alter table public.game_players enable row level security;
alter table public.answers enable row level security;
