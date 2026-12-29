-- Additive migration for the self-hosted fabrique_impact schema only.
-- Apply before publishing the matching front end; the previous one keeps working.
begin;

alter table fabrique_impact.companies
  add column siret text
    constraint companies_siret_format check (siret ~ '^[0-9]{14}$'),
  add column employee_count integer
    constraint companies_employee_count_range check (employee_count between 0 and 1000000);

-- Row access stays limited to owners and admins by the company_update policy.
grant update (siret, employee_count) on fabrique_impact.companies to authenticated;

-- Amounts in euros, excluding VAT. Null means "not entered", which differs from zero.
-- The existing table grants and company_access policy already cover these columns.
alter table fabrique_impact.actions
  add column cost_amount numeric(11, 2)
    constraint actions_cost_amount_range check (cost_amount between 0 and 100000000),
  add column gain_amount numeric(11, 2)
    constraint actions_gain_amount_range check (gain_amount between 0 and 100000000);

notify pgrst, 'reload schema';
commit;
