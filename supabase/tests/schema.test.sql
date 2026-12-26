begin;
select plan(13);
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000a1', 'a@test.dev');
insert into public.topics (id, name, owner_id) values
  ('00000000-0000-0000-0000-000000000101', 'Chemistry', null),
  ('00000000-0000-0000-0000-000000000102', 'Drawing', '00000000-0000-0000-0000-0000000000a1');
insert into public.question_sets (id, topic_id, owner_id, name, is_general, origin) values
  ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-0000000000a1', 'Mine', false, 'manual');

select throws_ok($$insert into public.topics (name, owner_id) values (' chemistry', '00000000-0000-0000-0000-0000000000a1')$$,
  'P0001', 'topic_name_taken_by_general', 'private topic cannot reuse a general name');
select throws_ok($$insert into public.topics (name) values ('CHEMISTRY')$$, '23505', null, 'general topic names unique, case-insensitive');
select throws_ok($$insert into public.question_sets (topic_id, owner_id, name, is_general, origin) values ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-0000000000a1', 'G', true, 'manual')$$,
  'P0001', 'general_set_needs_general_topic', 'general set must be under a general topic');
select throws_ok($$insert into public.questions (set_id, position, text, options, correct_index) values ('00000000-0000-0000-0000-000000000201', 0, 'Q', array['a','b','c'], 0)$$, '23514', null, 'exactly 4 options');
select throws_ok($$insert into public.questions (set_id, position, text, options, correct_index) values ('00000000-0000-0000-0000-000000000201', 0, 'Q', array['Paris','paris ','Rome','Oslo'], 0)$$, '23514', null, 'options unique case-insensitively after trim');
select throws_ok($$insert into public.questions (set_id, position, text, options, correct_index) values ('00000000-0000-0000-0000-000000000201', 0, 'Q', array['a','b','c','d'], 4)$$, '23514', null, 'correct_index 0-3');
select throws_ok($$insert into public.questions (set_id, position, text, options, correct_index) values ('00000000-0000-0000-0000-000000000201', 0, 'Q', array[['a','b'],['c','d']], 0)$$, '23514', null, 'options must be a 1-D array');
select throws_ok($$insert into public.questions (set_id, position, text, options, correct_index) values ('00000000-0000-0000-0000-000000000201', 0, 'Q' || repeat(' ', 600), array['a','b','c','d'], 0)$$, '23514', null, 'text length counts padding');
select lives_ok($$insert into public.questions (set_id, position, text, options, correct_index, status) values ('00000000-0000-0000-0000-000000000201', 0, 'Capital of France?', array['Paris','Rome','Berlin','Madrid'], 0, 'published')$$, 'valid question');
select throws_ok($$insert into public.games (code, set_ids, question_count) values ('K7Q2P0', '{}', 1)$$, '23514', null, 'game code alphabet excludes 0/O/1/I/L');
select lives_ok($$insert into public.games (id, code, set_ids, question_count) values ('00000000-0000-0000-0000-000000000301', 'K7Q2PX', '{}', 1)$$, 'valid game');
select throws_ok($$insert into public.game_players (game_id, nickname, avatar) values ('00000000-0000-0000-0000-000000000301', 'Riya', '9-0-0')$$, '23514', null, 'avatar code 0-7 each');
select throws_ok($$insert into public.game_players (game_id, nickname, avatar) values ('00000000-0000-0000-0000-000000000301', '   ', '1-2-3')$$, '23514', null, 'nickname 1-20 after trim');
select * from finish();
rollback;
