-- TeacherDox Company Passport: lean version (basics + traction so far), 2026-12-04.
-- Run in the Supabase SQL editor. Safe to re-run.
begin;

update public.companies set
  one_line = $$TeacherDox turns a board photo or a 30-second WhatsApp voice note into a teaching diary entry.$$,
  description = $$Teachers in India hand-write a teaching diary every day. TeacherDox does it for them on WhatsApp: no new app, no training.$$,
  city = 'Proddatur',
  founded_year = 2026,
  website = 'https://teacherdox.com',
  problem = $$Teachers spend 30–45 minutes every day hand-writing their diary from memory, and the records are hard for headmasters to check.$$,
  solution = $$After class, the teacher sends a board photo or a voice note (Telugu or English) on WhatsApp. TeacherDox writes the diary entry in seconds, and the headmaster countersigns.$$,
  product = null,
  market = null,
  business_model = $$Free for teachers. Schools subscribe from ₹999/month.$$,
  funding_history_declaration = $$Bootstrapped. No external investment yet.$$,
  roadmap = $$[
    "Market-ready version on a verified WhatsApp number",
    "~20-school government pilot in Andhra Pradesh",
    "Paying schools across South India"
  ]$$::jsonb,
  team = $$[
    {"name": "Sandeep Kumar Eeri",
     "role": "Founder & Director",
     "bio": "Station F Fighter Apprentice. Building from Proddatur, Andhra Pradesh."}
  ]$$::jsonb,
  updated_at = now()
where slug = 'teacherdox';

-- Milestones: traction only.
delete from public.milestones m
using public.companies c
where m.company_id = c.id and c.slug = 'teacherdox'
  and m.title in (
    'TeacherDox Core open-sourced (MIT)',
    'Cloud credits from Google for Startups and AWS',
    'Market-ready version on a verified WhatsApp number'
  );

update public.milestones m set
  description = 'Tested on WhatsApp at ZPHS Ayyavaripalli, a government school in Andhra Pradesh. Demo: youtube.com/shorts/uJ1Gsx5faiY'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox' and m.title = 'MVP tested in a government school';

update public.milestones m set
  description = 'About 20 government schools in one mandal, Andhra Pradesh.'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox' and m.title = 'Mandal pilot approved';

update public.milestones m set description = 'Startup India, DIPP273273.'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox' and m.title = 'DPIIT-recognised startup';

update public.milestones m set
  title = 'Meta Global AI Developer Hackathon',
  description = 'Selected for the startup track, November 2026.'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox'
  and m.title in ('Selected for the Meta Global AI Developer Hackathon', 'Meta Global AI Developer Hackathon');

update public.milestones m set description = 'International startup programme, Paris.'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox' and m.title = 'Station F Fighter Apprentice';

update public.milestones m set description = 'Pilot across about 20 government schools, with a report on time saved.'
from public.companies c
where m.company_id = c.id and c.slug = 'teacherdox' and m.title = '~20-school mandal pilot live';

commit;

select m.status, m.title
from public.milestones m join public.companies c on c.id = m.company_id
where c.slug = 'teacherdox'
order by m.status, m.title;
