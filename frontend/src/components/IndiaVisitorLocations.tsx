import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const regions = Object.entries({
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh',
  DH: 'Dadra and Nagar Haveli and Daman and Diu', DL: 'Delhi', GA: 'Goa',
  GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh', JK: 'Jammu and Kashmir',
  JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh',
  LD: 'Lakshadweep', MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur',
  ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha',
  PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim',
  TN: 'Tamil Nadu', TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh',
  UK: 'Uttarakhand', WB: 'West Bengal',
});

const aliases: Record<string, string> = {
  CT: 'CG', DD: 'DH', DN: 'DH', OR: 'OD', TG: 'TS', UT: 'UK',
};
const regionNames = new Map(regions);
type Location = { region: string; city: string; visitors: number };

export default function IndiaVisitorLocations({ day, refresh, close }: {
  day: 'Today' | 'Yesterday';
  refresh: number;
  close: () => void;
}) {
  const [locations, setLocations] = useState<Location[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLocations() {
      setLocations(null);
      setError(false);
      const { data, error } = await supabase.rpc('get_india_visitor_locations_for_day', {
        p_days_ago: day === 'Today' ? 0 : 1,
      });
      if (!active) return;
      setError(Boolean(error));
      setLocations(error ? [] : data ?? []);
    }

    void loadLocations();
    return () => { active = false; };
  }, [day, refresh]);

  return (
    <section id="india-visitor-locations" className="mt-4 rounded-xl border border-amber-400/20 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-amber-300">{day} · India</h3>
        <button type="button" onClick={close} className="rounded px-2 py-1 text-xs underline">Close</button>
      </div>
      <p className="mt-1 text-xs text-slate-300">Eastern Time · Approximate network location</p>
      {error && <p role="status" className="mt-2 text-xs">Location reporting is unavailable.</p>}
      {locations === null && <p role="status" className="mt-2 text-xs">Loading locations…</p>}
      {locations?.length === 0 && !error && (
        <p className="mt-2 text-xs text-slate-300">No India locations recorded for this day.</p>
      )}
      {!!locations?.length && (
        <ul className="mt-2 divide-y divide-slate-700 text-sm">
          {locations.map(({ region, city, visitors }) => (
            <li key={JSON.stringify([region, city])} className="flex justify-between gap-3 py-2">
              <div>
                <p>{city || 'Locality unavailable'}</p>
                <p className="text-xs text-slate-300">{regionNames.get(aliases[region] ?? region) ?? 'State unavailable'}</p>
              </div>
              <span className="shrink-0">{visitors.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-slate-300">Counts are unique browsers per locality.</p>
    </section>
  );
}
