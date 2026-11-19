-- Qofound seed data — first real-world pilot: TeacherDox.
--
-- Every field below comes from information explicitly supplied by the
-- TeacherDox founder (TeacherDox_Application_Kit.md). Nothing here is
-- invented. Fields the founder left blank ([FILL]) are left blank and
-- labelled founder-submitted / unverified.
--
-- Run after schema.sql. The company is created unowned (founder_id null)
-- so no fabricated auth user is implied; the founder can claim ownership
-- through the dashboard/admin flow.

insert into public.companies (
  slug, name, one_line, description, industry, country,
  stage, product_status, problem, solution, product, market,
  business_model, funding_history_declaration,
  first_believer_round, first_believer_round_details,
  roadmap, is_pilot, published
)
values (
  'teacherdox',
  'TeacherDox',
  'TeacherDox reads the classroom board and writes the teaching diary, on WhatsApp.',
  'WhatsApp-first teaching records infrastructure: a teacher snaps the board after class, and AI turns it into a signed, verifiable teaching record — no app, no forms.',
  'EdTech',
  'India',
  'building',
  'prototype',
  'Across the Global South, most teachers have no computers or school software — just a board, a register and a pen. Every lesson is written twice: on the board, then wiped off and copied again by hand into a teaching diary. That costs a teacher 30–45 minutes every day, and produces records that are slow to write, hard to check and easy to lose. Headmasters and education offices cannot see what was actually taught until it is too late.',
  'After class, the teacher snaps the board on WhatsApp — and can add a voice note or a typed line. TeacherDox Record Engine finds the board in the photo, reads it, hears the voice note and writes a structured diary entry (class, subject, topic, what was taught, homework). A second check tests every field against the photo; if anything is unclear, it asks the teacher instead of guessing. One tap signs the day. Headmasters and education offices see diaries live, and every signed entry is an open, cryptographically signed record anyone can verify.',
  'WhatsApp-first Record Engine: board-photo transcription, voice-note transcription, structured diary entry (class, subject, topic, what was taught, homework), field-level verification against the photo, one-tap signature, cryptographically signed .tdx teaching records.',
  'Teachers in the Global South who keep a teaching diary; headmasters and education offices that need trustworthy, live classroom records.',
  '₹99/month after a 30-day free trial (₹279/quarter, ₹999/year). One school plan covers all teachers, invoiced directly.',
  'No external equity investment has been received.',
  false,
  null,
  '["Indian-language voice end to end (Malayalam/Telugu)", "Syllabus-coverage agent", "Headmaster and district dashboards", "Paying pilot schools in Kerala and Andhra Pradesh"]',
  true,
  true
);

-- Evidence: founder-submitted only, not yet reviewed or verified.
insert into public.evidence (
  company_id, title, description, file_type, label, uploaded_by
)
select id, 'TeacherDox Application Kit (founder-supplied)', 'Reusable answers for accelerator and grant applications, supplied by the founder. Contains [FILL] and [VERIFY] placeholders for traction numbers the founder has not yet disclosed.', 'text/markdown', 'founder_submitted', null
from public.companies where slug = 'teacherdox';

insert into public.evidence (
  company_id, title, description, file_type, label, uploaded_by
)
select id, 'TeacherDox Autonomous Operations Blueprint (founder-supplied)', 'Product and operations blueprint describing the autonomous teaching-records loop, guardrails and build phases. Supplied by the founder.', 'text/markdown', 'founder_submitted', null
from public.companies where slug = 'teacherdox';

insert into public.milestones (
  company_id, title, description, date, status
)
select id, 'Live in production on WhatsApp in India', 'Live production WhatsApp service in India (+91 62810 53531, teacherdox.com). Founder-supplied — not independently verified.', null, 'achieved'
from public.companies where slug = 'teacherdox';

insert into public.milestones (
  company_id, title, description, date, status
)
select id, 'TeacherDox Core open-sourced (MIT)', 'Open-sourced infrastructure: the .tdx teaching-record standard, signature and verification layer, and Record Engine — 98 automated tests, CI. github.com/sandeepkumareeri/teacherdox-core. Founder-supplied.', null, 'achieved'
from public.companies where slug = 'teacherdox';

insert into public.milestones (
  company_id, title, description, date, status
)
select id, 'School pilots starting', 'School pilots starting in Kerala and Andhra Pradesh. Founder-supplied — numbers not yet disclosed.', null, 'planned'
from public.companies where slug = 'teacherdox';

insert into public.milestones (
  company_id, title, description, date, status
)
select id, 'Meta Global AI Developer Hackathon submission', 'Submitted to the Meta Global AI Developer Hackathon (Startup track, Nov 2026). Founder-supplied.', null, 'achieved'
from public.companies where slug = 'teacherdox';

insert into public.audit_log (actor_id, action, target_type, target_id, metadata)
values (
  null, 'seed', 'company', 'teacherdox',
  jsonb_build_object(
    'note', 'TeacherDox pilot Company Passport seeded from founder-supplied info only. All traction fields left blank where the founder did not supply them.'
  )
);
