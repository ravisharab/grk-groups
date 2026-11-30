import { useState } from 'react';
import {
  Droplets,
  Lightbulb,
  Trash2,
  Waves,
  Route,
  Bug,
  Bath,
  Trees,
  Wrench,
  Landmark,
  Wallet,
  Flower,
  MessageSquare,
  Brush,
  ExternalLink,
} from 'lucide-react';

const facilities = [
  {
    icon: Droplets,
    title: 'తాగునీటి సరఫరా',
    details: 'ప్రజలకు సురక్షితమైన తాగునీరు అందించడం.',
  },
  {
    icon: Lightbulb,
    title: 'వీధి దీపాలు',
    details: 'వీధి దీపాల నిర్వహణ, అవసరమైన మరమ్మతులు.',
  },
  {
    icon: Brush,
    title: 'గ్రామ పారిశుధ్యం',
    details: 'వీధులు, బహిరంగ ప్రదేశాలను పరిశుభ్రంగా ఉంచడం.',
  },
  {
    icon: Trash2,
    title: 'చెత్త సేకరణ',
    details: 'ఇళ్ల నుంచి చెత్త సేకరణ, వ్యర్థాల నిర్వహణ.',
  },
  {
    icon: Waves,
    title: 'మురుగు కాలువలు',
    details: 'కాలువల శుభ్రత, మురుగునీటి నిల్వ నివారణ.',
  },
  {
    icon: Bug,
    title: 'దోమల నివారణ',
    details: 'దోమల పెరుగుదలను అరికట్టే చర్యలు.',
  },
  {
    icon: Route,
    title: 'గ్రామ రహదారులు',
    details: 'పంచాయతీ పరిధిలోని రోడ్ల నిర్వహణ.',
  },
  {
    icon: Droplets,
    title: 'నీటి ట్యాంకులు',
    details: 'నీటి ట్యాంకుల శుభ్రత, నీటి నాణ్యత పర్యవేక్షణ.',
  },
  {
    icon: Wrench,
    title: 'నీటి పైపులు, పంపులు',
    details: 'నీటి లీకేజీలు, పంపుల మరమ్మతులు.',
  },
  {
    icon: Bath,
    title: 'ప్రజా మరుగుదొడ్లు',
    details: 'ప్రజా మరుగుదొడ్ల పరిశుభ్రత, నిర్వహణ.',
  },
  {
    icon: Flower,
    title: 'శ్మశానవాటిక',
    details: 'శ్మశానవాటిక నిర్వహణ, అవసరమైన సౌకర్యాలు.',
  },
  {
    icon: Trees,
    title: 'గ్రామ పచ్చదనం',
    details: 'మొక్కల పెంపకం, సంరక్షణ.',
  },
  {
    icon: Landmark,
    title: 'ప్రజా ఆస్తులు',
    details: 'పంచాయతీ భవనాలు, ప్రజా ఆస్తుల నిర్వహణ.',
  },
  {
    icon: Wallet,
    title: 'గ్రామ నిధులు',
    details: 'ఆదాయం, ఖర్చులు, అభివృద్ధి పనుల వివరాలు.',
  },
  {
    icon: MessageSquare,
    title: 'ప్రజా ఫిర్యాదులు',
    details: 'గ్రామ సమస్యలు, పరిష్కార స్థితి పర్యవేక్షణ.',
  },
];

const months = [
  'జనవరి', 'ఫిబ్రవరి', 'మార్చి',
  'ఏప్రిల్', 'మే', 'జూన్',
  'జూలై', 'ఆగస్టు', 'సెప్టెంబర్',
  'అక్టోబర్', 'నవంబర్', 'డిసెంబర్',
];

export default function PanchayatFacilities() {
  const now = new Date();

  const [month, setMonth] = useState(
    months[now.getMonth()]
  );

  const [year, setYear] = useState(
    String(now.getFullYear())
  );

  const years = Array.from(
    { length: now.getFullYear() - 2021 + 1 },
    (_, i) => String(now.getFullYear() - i)
  );

  return (
    <div className="mt-5 space-y-4">

      <header className="rounded-xl bg-[#14213D] p-5 text-center">
        <h2 className="text-3xl font-bold text-amber-300">
          గ్రామ పంచాయతీ సౌకర్యాలు
        </h2>
        <p className="mt-2 text-xl leading-8 text-white">
          మన గ్రామం – మన హక్కులు – మన బాధ్యతలు
        </p>
      </header>

      <section className="rounded-xl border border-[#E8D9AE] bg-white p-4">

        <h3 className="text-2xl font-bold text-[#101C32]">
          నెలవారీ గ్రామ సౌకర్యాల పర్యవేక్షణ
        </h3>

        <div className="mt-4 grid grid-cols-2 gap-3">

          <label className="text-lg font-semibold">
            సంవత్సరం
            <select
              value={year}
              onChange={e => setYear(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#DCC88C] bg-white p-3"
            >
              {years.map(y => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>

          <label className="text-lg font-semibold">
            నెల
            <select
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#DCC88C] bg-white p-3"
            >
              {months.map(m => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>

        </div>

        <p className="mt-4 rounded-lg bg-[#F1EBDD] p-3 text-center text-xl font-bold text-[#101C32]">
          {month} {year} – గ్రామ సౌకర్యాల వివరాలు
        </p>

      </section>

      <div className="grid gap-3 sm:grid-cols-2">

        {facilities.map(item => {
          const Icon = item.icon;

          return (
            <section
              key={item.title}
              className="rounded-xl border border-[#E8D9AE] bg-[#FAF8F0] p-4"
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={30}
                  className="shrink-0 text-[#1E3A5F]"
                />
                <h3 className="text-xl font-bold text-[#101C32]">
                  {item.title}
                </h3>
              </div>

              <p className="mt-3 text-lg leading-8">
                {item.details}
              </p>

              <div className="mt-3 rounded-lg bg-white p-3">
                <p className="text-lg font-semibold">
                  నెలవారీ ఖర్చు
                </p>
                <p className="mt-1 text-lg font-bold text-[#14213D]">
                  త్వరలో అందుబాటులో ఉంటుంది
                </p>
              </div>

              <p className="mt-3 text-base leading-7 text-slate-600">
                సేవల స్థితి: సమాచారం సేకరించాలి
              </p>
            </section>
          );
        })}

      </div>

      <section className="space-y-3 rounded-xl border border-[#E8D9AE] bg-white p-4">

        <h3 className="text-2xl font-bold text-[#101C32]">
          గ్రామ సౌకర్యాలు అందకపోతే?
        </h3>

        <p className="text-lg leading-8">
          సంబంధిత పంచాయతీ కార్యదర్శిని సంప్రదించండి.
          సమస్య పరిష్కారం కాకపోతే సంబంధిత
          అధికారులకు ఫిర్యాదు చేయండి.
        </p>

        <a
          href="https://meekosam.ap.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#14213D] p-4 text-center text-xl font-bold text-white"
        >
          ప్రభుత్వ ఫిర్యాదు పోర్టల్
          <ExternalLink size={20} />
        </a>

        <a
          href="https://ps.janasenaparty.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-red-700 p-4 text-center text-xl font-bold text-white"
        >
          జనసేన ప్రజా సమస్యల పోర్టల్
          <ExternalLink size={20} />
        </a>

      </section>

      <p className="rounded-lg bg-slate-100 p-4 text-lg leading-8 text-slate-600">
        ఇవి గ్రామ సౌకర్యాల నెలవారీ పర్యవేక్షణ అంశాలు.
        సేవల నిర్వహణ, నిధుల కేటాయింపు సంబంధిత శాఖలు,
        పథకాలు మరియు ప్రభుత్వ నిబంధనలపై ఆధారపడి ఉంటాయి.
        అధికారిక ఖర్చుల వివరాలు అందిన తరువాత ప్రచురిస్తాము.
      </p>

    </div>
  );
}
