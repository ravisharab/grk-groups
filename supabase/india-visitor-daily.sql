begin;

create or replace function public.get_india_visitor_locations_for_day(p_days_ago integer)
returns table (region text, city text, visitors bigint)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if public.is_analytics_owner() is distinct from true then
    raise exception 'Owner access required' using errcode = '42501';
  end if;

  if p_days_ago is null or p_days_ago not in (0, 1) then
    raise exception 'Choose today or yesterday' using errcode = '22023';
  end if;

  return query
    select visits.region, visits.city, count(distinct visits.visitor)
    from public.india_visitor_locations as visits
    where visits.visit_date = (now() at time zone 'America/New_York')::date - p_days_ago
    group by visits.region, visits.city
    order by count(distinct visits.visitor) desc, visits.region, visits.city;
end;
$$;

revoke all on function public.get_india_visitor_locations_for_day(integer) from public, anon;
grant execute on function public.get_india_visitor_locations_for_day(integer) to authenticated;

commit;
