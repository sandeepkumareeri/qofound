-- Allow "mvp" as a product status (between prototype and beta).
alter table public.companies drop constraint if exists companies_product_status_check;
alter table public.companies
  add constraint companies_product_status_check
  check (product_status in ('prototype', 'mvp', 'beta', 'launched'));
