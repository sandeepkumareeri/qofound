-- Circle of 10 — access-rule test
--
-- Paste into the Supabase SQL editor and run. It is SELF-CLEANING:
-- everything runs inside one DO block that always ends by raising an
-- exception carrying the results, so Postgres rolls back every row it
-- created (users, company, circle, requests). Nothing is left behind.
--
-- Read the result in the error message:
--   "CIRCLE ACCESS TEST — 18/18 PASS"  → all good
--   Any "FAIL" line                     → that rule is broken
--
-- Roles are simulated with set_config('role', …) and
-- set_config('request.jwt.claims', …), which is what auth.uid() reads.

do $$
declare
  -- Throwaway identities (valid UUIDs, never used elsewhere).
  u_founder uuid := '00000000-0000-4000-8000-0000000000f1';
  u_a       uuid := '00000000-0000-4000-8000-0000000000a1';
  u_b       uuid := '00000000-0000-4000-8000-0000000000b1';
  u_c       uuid := '00000000-0000-4000-8000-0000000000c1';
  v_company uuid := '00000000-0000-4000-8000-0000000000e1';
  v_draft_company uuid := '00000000-0000-4000-8000-0000000000e2';
  v_circle  uuid := '00000000-0000-4000-8000-0000000000d1';
  r_a uuid; r_b uuid; r_c uuid;
  n int;
  j json;
  t text;
  passed int := 0;
  total int := 0;
  report text := '';
begin
  ------------------------------------------------------------------
  -- Setup (as the database owner)
  ------------------------------------------------------------------
  insert into auth.users (id, email, raw_user_meta_data, aud, role)
  values
    (u_founder, 'qa-founder@circle.test', '{"full_name":"QA Founder","role":"founder"}', 'authenticated', 'authenticated'),
    (u_a,       'qa-a@circle.test',       '{"full_name":"Believer A","role":"believer"}', 'authenticated', 'authenticated'),
    (u_b,       'qa-b@circle.test',       '{"full_name":"Believer B","role":"believer"}', 'authenticated', 'authenticated'),
    (u_c,       'qa-c@circle.test',       '{"full_name":"Believer C","role":"believer"}', 'authenticated', 'authenticated');
  -- profiles are created by the on_auth_user_created trigger.

  insert into public.companies (id, slug, name, founder_id, published)
  values (v_company, 'qa-circle-test-published', 'QA Circle Co', u_founder, true),
         (v_draft_company, 'qa-circle-test-draft', 'QA Draft Co', u_founder, false);

  insert into public.believer_circles (id, company_id, status, seats_total, pool_percent, min_seats)
  values (v_circle, v_company, 'open', 2, 5, 1);

  insert into public.circle_terms (circle_id, seat_amount_inr, instrument, discount_percent)
  values (v_circle, 50000, 'ccps', 20);

  ------------------------------------------------------------------
  -- 1. Believer A requests a seat (insert policy)
  ------------------------------------------------------------------
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
  insert into public.seat_requests (circle_id, believer_id, message, acknowledged_at, status)
  values (v_circle, u_a, 'I believe in this.', now(), 'requested') returning id into r_a;
  total := total + 1; passed := passed + 1; report := report || E'\nPASS  believer can request a seat on an open circle';

  ------------------------------------------------------------------
  -- 2. Anonymous visitor
  ------------------------------------------------------------------
  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);

  select count(*) into n from public.circle_terms;
  total := total + 1;
  if n = 0 then passed := passed + 1; report := report || E'\nPASS  visitor cannot read seat price (circle_terms)';
  else report := report || E'\nFAIL  visitor can read circle_terms'; end if;

  select count(*) into n from public.seat_requests;
  total := total + 1;
  if n = 0 then passed := passed + 1; report := report || E'\nPASS  visitor cannot read seat requests or messages';
  else report := report || E'\nFAIL  visitor can read seat_requests'; end if;

  j := public.circle_public_view(v_company);
  total := total + 1;
  if j is not null and (j->'circle'->>'seats_total')::int = 2 and j::text not like '%seat_amount%' then
    passed := passed + 1; report := report || E'\nPASS  public view shows the circle without any price';
  else report := report || E'\nFAIL  public view missing or leaks price: ' || coalesce(j::text, 'null'); end if;

  ------------------------------------------------------------------
  -- 3. Believer B (another believer)
  ------------------------------------------------------------------
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', u_b, 'role', 'authenticated')::text, true);

  select count(*) into n from public.seat_requests where id = r_a;
  total := total + 1;
  if n = 0 then passed := passed + 1; report := report || E'\nPASS  believer cannot see another believer''s request';
  else report := report || E'\nFAIL  believer B can see believer A''s request'; end if;

  select count(*) into n from public.circle_terms;
  total := total + 1;
  if n = 0 then passed := passed + 1; report := report || E'\nPASS  believer cannot see the price before invitation';
  else report := report || E'\nFAIL  believer B can see terms before invitation'; end if;

  insert into public.seat_requests (circle_id, believer_id, message, acknowledged_at, status)
  values (v_circle, u_b, 'Count me in.', now(), 'requested') returning id into r_b;

  ------------------------------------------------------------------
  -- 4. Believer A cannot invite themselves or edit their message
  ------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
  total := total + 1;
  begin
    update public.seat_requests set status = 'invited' where id = r_a;
    report := report || E'\nFAIL  believer invited themselves';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  believer cannot invite themselves';
  end;

  total := total + 1;
  begin
    update public.seat_requests set message = 'edited' where id = r_a;
    report := report || E'\nFAIL  believer edited their message after requesting';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  believer cannot edit a submitted request';
  end;

  ------------------------------------------------------------------
  -- 5. Founder
  ------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u_founder, 'role', 'authenticated')::text, true);

  total := total + 1;
  begin
    insert into public.seat_requests (circle_id, believer_id, message, acknowledged_at, status)
    values (v_circle, u_founder, 'me', now(), 'requested');
    report := report || E'\nFAIL  founder requested a seat in their own circle';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  founder cannot request a seat in their own circle';
  end;

  total := total + 1;
  begin
    insert into public.believer_circles (company_id, status) values (v_draft_company, 'open');
    report := report || E'\nFAIL  circle opened for an unpublished company';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  a circle cannot be opened for an unpublished company';
  end;

  update public.seat_requests set status = 'invited' where id = r_a;
  update public.seat_requests set status = 'invited' where id = r_b;

  total := total + 1;
  begin
    update public.seat_requests set seat_number = 7 where id = r_a;
    report := report || E'\nFAIL  founder edited a seat number outside confirm';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  founder cannot edit seat numbers outside confirm';
  end;

  total := total + 1;
  begin
    update public.seat_requests set status = 'confirmed', allotment_attested_at = now() where id = r_a;
    report := report || E'\nFAIL  confirmed before the legal checklist';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  confirm blocked before allotment + certificates';
  end;

  update public.believer_circles
     set checklist = jsonb_build_object('allotment', now(), 'certificates', now())
   where id = v_circle;

  total := total + 1;
  begin
    update public.seat_requests set status = 'confirmed' where id = r_a;
    report := report || E'\nFAIL  confirmed without the per-seat attestation';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  confirm blocked without the per-seat attestation';
  end;

  update public.seat_requests set status = 'confirmed', allotment_attested_at = now() where id = r_a;
  select seat_number into n from public.seat_requests where id = r_a;
  total := total + 1;
  if n = 1 then passed := passed + 1; report := report || E'\nPASS  confirm works after checklist + attestation (seat #1)';
  else report := report || E'\nFAIL  confirm did not assign seat #1 (got ' || coalesce(n::text, 'null') || ')'; end if;

  -- Fill the last seat, then try to exceed capacity (seats_total = 2).
  update public.seat_requests set status = 'confirmed', allotment_attested_at = now() where id = r_b;

  perform set_config('request.jwt.claims', json_build_object('sub', u_c, 'role', 'authenticated')::text, true);
  insert into public.seat_requests (circle_id, believer_id, message, acknowledged_at, status)
  values (v_circle, u_c, 'Me too.', now(), 'requested') returning id into r_c;

  perform set_config('request.jwt.claims', json_build_object('sub', u_founder, 'role', 'authenticated')::text, true);
  update public.seat_requests set status = 'invited' where id = r_c;
  total := total + 1;
  begin
    update public.seat_requests set status = 'confirmed', allotment_attested_at = now() where id = r_c;
    report := report || E'\nFAIL  confirmed more seats than the circle has';
  exception when others then
    passed := passed + 1; report := report || E'\nPASS  cannot confirm more seats than the circle has';
  end;

  ------------------------------------------------------------------
  -- 6. Confirmed believer A: sees terms; name hidden until opted in
  ------------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
  select count(*) into n from public.circle_terms where circle_id = v_circle;
  total := total + 1;
  if n = 1 then passed := passed + 1; report := report || E'\nPASS  invited/confirmed believer can see their terms';
  else report := report || E'\nFAIL  confirmed believer cannot see terms'; end if;

  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  j := public.circle_public_view(v_company);
  total := total + 1;
  if j::text not like '%Believer A%' then passed := passed + 1; report := report || E'\nPASS  public view hides names by default';
  else report := report || E'\nFAIL  public view exposed a name without opt-in'; end if;

  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
  update public.seat_requests set show_publicly = true where id = r_a;

  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  j := public.circle_public_view(v_company);
  total := total + 1;
  if j::text like '%Believer A%' then passed := passed + 1; report := report || E'\nPASS  public view shows a name after the believer opts in';
  else report := report || E'\nFAIL  opted-in name not shown'; end if;

  ------------------------------------------------------------------
  -- Always roll back: report results via an exception.
  ------------------------------------------------------------------
  perform set_config('role', 'postgres', true);
  raise exception 'CIRCLE ACCESS TEST — %/% PASS (all test data rolled back)%', passed, total, report;
end $$;
