import { ChevronDown, Download, GraduationCap } from 'lucide-react';

const highlights = [
  {
    label: 'ముఖ్య తేదీలు',
    text: 'నోటిఫికేషన్ జనవరి 13, దరఖాస్తుకు చివరి తేదీ ఫిబ్రవరి 2, ప్రిలిమ్స్ మే 23, మెయిన్స్ ప్రారంభం ఆగస్టు 20, 2027. ఇవి UPSC క్యాలెండర్ తేదీలు. మార్పులు ఉంటే అధికారిక నోటిఫికేషన్ చూడండి.',
  },
  {
    label: 'విద్యార్హత',
    text: 'గుర్తింపు పొందిన విశ్వవిద్యాలయం నుంచి ఏదైనా బ్యాచిలర్ డిగ్రీ లేదా సమాన అర్హత ఉండాలి. IAS, IPS, Indian Foreign Service కోసం భారత పౌరసత్వం అవసరం.',
  },
  {
    label: 'వయస్సు, ప్రయత్నాలు',
    text: '2026 నిబంధనల ప్రకారం జనరల్ అభ్యర్థికి 21 ఏళ్లు నిండి ఉండాలి, 32 ఏళ్లు నిండి ఉండకూడదు. గరిష్ఠంగా 6 ప్రయత్నాలు. 2027 వయస్సు కట్‌ఆఫ్‌ను కొత్త నోటిఫికేషన్‌లో చూడండి.',
  },
  {
    label: 'ప్రిలిమ్స్',
    text: 'GSలో కరెంట్ అఫైర్స్, చరిత్ర, భూగోళశాస్త్రం, రాజ్యాంగం, ఆర్థిక వ్యవస్థ, పర్యావరణం, సైన్స్. CSATలో గణితం, రీజనింగ్, కాంప్రహెన్షన్. CSATలో కనీసం 33% అవసరం.',
  },
  {
    label: 'మెయిన్స్, ఇంటర్వ్యూ',
    text: 'మెయిన్స్‌లో Essay, 4 General Studies పేపర్లు, ఒక Optional సబ్జెక్టుకు 2 పేపర్లు ఉంటాయి. భాషా పేపర్లు అర్హత కోసం. తుది ర్యాంకుకు మెయిన్స్ 1,750, ఇంటర్వ్యూ 275 మార్కులు కలుస్తాయి.',
  },
  {
    label: 'తెలుగు మీడియం',
    text: 'మెయిన్స్‌లో జవాబులు తెలుగులో రాయవచ్చు. Telugu Literatureను Optionalగా ఎంచుకోవచ్చు. ప్రిలిమ్స్ ప్రశ్నపత్రాలు ఇంగ్లీష్, హిందీలో ఉంటాయి.',
  },
  {
    label: 'కోచింగ్ ఎంపికలు',
    text: 'హైదరాబాద్‌లో La Excellence IAS Academy (అశోక్ నగర్), విజయవాడలో Vijetha IAS Academy (ఎనికేపాడు). చేరేముందు బ్యాచ్ తేదీ, ఫీజు, తెలుగు వివరణ, మెయిన్స్ జవాబులకు ఫీడ్‌బ్యాక్ గురించి అడగండి.',
  },
];

export default function UpscNotification() {
  return (
    <section aria-label="UPSC 2027" className="space-y-3">
      <details className="group overflow-hidden rounded-3xl border-2 border-amber-400 bg-emerald-950 shadow-[0_0_22px_rgba(250,204,21,0.25)]">
        <summary className="relative block cursor-pointer list-none rounded-[inherit] bg-gradient-to-br from-emerald-950 via-[#14513d] to-emerald-950 px-5 py-10 text-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber-200 sm:py-14 [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(253,224,71,0.14),transparent_68%)]" />
          <span className="relative mx-auto flex max-w-3xl flex-col items-center">
            <GraduationCap aria-hidden="true" className="mb-4 size-9 text-amber-300 sm:size-11" />
            <span className="text-xl font-bold leading-relaxed text-amber-100 sm:text-3xl">
              సివిల్ సర్వీసెస్ పరీక్ష
            </span>
            <span lang="en" className="mt-2 text-sm font-black tracking-[0.18em] text-emerald-200 sm:text-lg">
              UPSC NOTIFICATION
            </span>
            <span className="mt-3 text-6xl font-black leading-none tracking-widest text-amber-300 [text-shadow:0_0_22px_rgba(250,204,21,0.45)] sm:text-8xl">
              2027
            </span>
            <span className="mt-5 font-semibold text-amber-100">
              జనరల్ కేటగిరీ (UR) · ప్రిలిమ్స్ మే 23
            </span>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-emerald-950 px-5 py-2 font-bold text-amber-200">
              <span className="group-open:hidden">పరీక్ష వివరాలు చూడండి</span>
              <span className="hidden group-open:inline">పరీక్ష వివరాలు మూసివేయండి</span>
              <ChevronDown aria-hidden="true" className="size-5 group-open:rotate-180" />
            </span>
          </span>
        </summary>

        <div className="border-t border-amber-300 bg-amber-50 px-5 py-5 sm:px-8">
          <h2 className="text-xl font-bold leading-relaxed text-emerald-950">
            UPSC సివిల్ సర్వీసెస్ 2027 — జనరల్ కేటగిరీ (UR)
          </h2>
          <ul className="mt-3 list-disc space-y-2 ps-5 leading-7 marker:text-emerald-700">
            {highlights.map(({ label, text }) => (
              <li key={label}><strong>{label}:</strong> {text}</li>
            ))}
          </ul>
          <a href="https://www.upsc.gov.in/examination-calendar/"
            className="mt-4 inline-block font-bold text-emerald-800 underline underline-offset-4">
            అధికారిక UPSC పరీక్ష క్యాలెండర్
          </a>
        </div>
      </details>
      <details className="group overflow-hidden rounded-2xl border-2 border-amber-400 bg-emerald-950 text-amber-50 shadow-md">
        <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-4 py-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber-200 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span lang="en" className="rounded-lg bg-amber-300 px-3 py-2 font-black tracking-wide text-emerald-950 shadow-[0_0_16px_rgba(252,211,77,0.55)] motion-safe:animate-pulse">
            HOW TO APPLY
          </span>
          <span className="font-semibold">దరఖాస్తు ఎలా చేయాలి?</span>
          <ChevronDown aria-hidden="true" className="ml-auto size-5 shrink-0 group-open:rotate-180" />
        </summary>

        <div className="border-t border-amber-300/40 px-4 py-5 sm:px-6">
          <ol className="list-decimal space-y-2 ps-5 leading-7">
            <li>2027 నోటిఫికేషన్‌లో జనరల్ కేటగిరీ అర్హతలు, గడువు, ఫీజు చూడండి.</li>
            <li>UPSC పోర్టల్‌లో అకౌంట్ సృష్టించి, Universal Registration (URN) పూర్తి చేయండి.</li>
            <li>Common Application Form నింపి, CSE Prelims 2027 ఫారమ్‌లో పరీక్ష కేంద్రం ఎంచుకోండి.</li>
            <li>వర్తించే ఫీజు చెల్లించి, వివరాలు పరిశీలించి Final Submit చేయండి. Application Number, రసీదు భద్రపరచండి.</li>
          </ol>
          <p className="mt-4 leading-7">ఈ దశలు 2026 పోర్టల్ విధానం ఆధారంగా ఇచ్చాం. దరఖాస్తు ముందు 2027 నోటిఫికేషన్‌లో తుది సూచనలు చూడండి.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a download href="/downloads/UPSC_2027_Application_Guide_Telugu.pdf"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-300 px-4 py-2 font-bold text-emerald-950">
              <Download aria-hidden="true" size={18} /> PDF గైడ్
            </a>
            <a download href="/downloads/UPSC_2027_Application_Guide_Telugu.docx"
              className="inline-flex items-center gap-2 rounded-lg border border-amber-300 px-4 py-2 font-bold text-amber-100">
              <Download aria-hidden="true" size={18} /> Word గైడ్
            </a>
            <a href="https://upsconline.nic.in/"
              className="inline-flex items-center rounded-lg px-2 py-2 font-semibold text-amber-100 underline underline-offset-4">
              అధికారిక UPSC పోర్టల్
            </a>
          </div>
        </div>
      </details>
    </section>
  );
}
