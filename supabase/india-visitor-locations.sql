begin;

create table if not exists public.india_visitor_locations (
  visitor uuid not null,
  region text not null,
  city text not null,
  visit_date date not null,
  primary key (visitor, region, city, visit_date)
);

alter table public.india_visitor_locations enable row level security;
revoke all on public.india_visitor_locations from public, anon, authenticated;
grant insert, select on public.india_visitor_locations to service_role;

create or replace function public.get_india_visitor_locations()
returns table (region text, city text, visitors bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.is_analytics_owner() is distinct from true then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  return query
    select visits.region, visits.city, count(distinct visits.visitor)
    from public.india_visitor_locations as visits
    where visits.visit_date >= (now() at time zone 'UTC')::date - 29
    group by visits.region, visits.city
    order by count(distinct visits.visitor) desc, visits.region, visits.city;
end;
$$;

revoke all on function public.get_india_visitor_locations() from public, anon;
grant execute on function public.get_india_visitor_locations() to authenticated;

commit;
