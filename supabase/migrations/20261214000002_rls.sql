-- RLS per docs/specs/01-data-model-and-security.md. RLS is enabled in the schema migration.

create function public.is_host() returns boolean
language sql stable as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
$$;

create policy topics_select on public.topics for select to authenticated
  using (public.is_host() and (owner_id is null or owner_id = auth.uid()));
create policy topics_insert on public.topics for insert to authenticated
  with check (public.is_host() and owner_id = auth.uid());
create policy topics_update on public.topics for update to authenticated
  using (public.is_host() and owner_id = auth.uid()) with check (public.is_host() and owner_id = auth.uid());
create policy topics_delete on public.topics for delete to authenticated
  using (public.is_host() and owner_id = auth.uid());

create policy sets_select_own on public.question_sets for select to authenticated
  using (public.is_host() and owner_id = auth.uid() and not is_general);
create policy sets_insert_own on public.question_sets for insert to authenticated
  with check (public.is_host() and owner_id = auth.uid() and is_general = false
    and exists (select 1 from public.topics t where t.id = question_sets.topic_id));
create policy sets_update_own on public.question_sets for update to authenticated
  using (public.is_host() and owner_id = auth.uid() and not is_general)
  with check (public.is_host() and owner_id = auth.uid() and is_general = false
    and exists (select 1 from public.topics t where t.id = question_sets.topic_id));
create policy sets_delete_own on public.question_sets for delete to authenticated
  using (public.is_host() and owner_id = auth.uid() and not is_general);

-- Client RLS never touches general sets or their questions (admin goes through the API).
create policy questions_owner_all on public.questions for all to authenticated
  using (public.is_host() and exists (select 1 from public.question_sets s where s.id = set_id and s.owner_id = auth.uid() and not s.is_general))
  with check (public.is_host() and exists (select 1 from public.question_sets s where s.id = set_id and s.owner_id = auth.uid() and not s.is_general));

create policy documents_select_own on public.documents for select to authenticated
  using (public.is_host() and owner_id = auth.uid());

-- games, game_questions, game_players, answers: no policies (deny-all; service role only).

create function public.list_general_sets(p_topic_id uuid default null)
returns table (id uuid, topic_id uuid, name text, published_count bigint)
language sql stable security definer set search_path = '' as $$
  select s.id, s.topic_id, s.name,
    (select count(*) from public.questions q where q.set_id = s.id and q.status = 'published')
  from public.question_sets s
  where public.is_host() and s.is_general and (p_topic_id is null or s.topic_id = p_topic_id)
$$;
revoke execute on function public.list_general_sets(uuid) from public, anon;
grant execute on function public.list_general_sets(uuid) to authenticated;
