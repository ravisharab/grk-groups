import {
  Megaphone,
  Route,
  Droplets,
  Waves,
  Lightbulb,
  Trash2,
  Wallet,
  FileText,
  ExternalLink,
} from 'lucide-react';

export default function JanaSenaComplaint() {

  const problems = [
    { icon: Route, title: 'రోడ్ల సమస్యలు' },
    { icon: Droplets, title: 'తాగునీటి సమస్యలు' },
    { icon: Waves, title: 'మురుగు కాలువల సమస్యలు' },
    { icon: Lightbulb, title: 'వీధి దీపాల సమస్యలు' },
    { icon: Trash2, title: 'పారిశుధ్య సమస్యలు' },
    { icon: Wallet, title: 'గ్రామాభివృద్ధికి సంబంధించిన సమస్యలు' },
    { icon: FileText, title: 'ఇతర ప్రజా సమస్యలు' },
  ];

  return (
    <div className="mt-5 space-y-5">

      <header className="rounded-2xl bg-gradient-to-r from-red-950 to-red-700 p-6 text-center text-white">

        <img src="/sopirala/janasena-portrait.webp" alt="జనసేన" className="mx-auto mb-4 h-48 w-48 rounded-full border-4 border-white object-cover object-top shadow-xl" />
        <Megaphone
          size={44}
          className="mx-auto mb-4 text-white"
        />

        <h2 className="text-3xl font-bold leading-relaxed md:text-4xl">
          జనసేన – ప్రజా సమస్యలు
        </h2>

        <p className="mt-3 text-2xl font-bold">
          శ్రీ పవన్ కళ్యాణ్ గారు
        </p>

        <p className="mt-2 text-xl">
          జనసేన పార్టీ అధ్యక్షులు
        </p>

      </header>

      <section className="rounded-xl border border-red-200 bg-red-50 p-5">

        <h3 className="text-2xl font-bold text-red-900">
          మీ సమస్యను తెలియజేయండి
        </h3>

        <p className="mt-3 text-xl leading-9">
          మన సోపిరాల గ్రామంలోని ప్రజా సమస్యలను
          జనసేన పార్టీ ప్రజా సమస్యల పోర్టల్ ద్వారా
          తెలియజేయవచ్చు.
        </p>

      </section>

      <section className="rounded-xl border border-red-200 bg-white p-5">

        <h3 className="mb-4 text-2xl font-bold text-red-900">
          ప్రజా సమస్యల వివరాలు
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">

          {problems.map(problem => {
            const Icon = problem.icon;

            return (
              <div
                key={problem.title}
                className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4"
              >
                <Icon
                  size={28}
                  className="shrink-0 text-red-700"
                />

                <span className="text-xl font-semibold leading-8">
                  {problem.title}
                </span>
              </div>
            );
          })}

        </div>
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-5">

        <h3 className="mb-4 text-2xl font-bold text-red-900">
          ఫిర్యాదు ఎలా చేయాలి?
        </h3>

        <ol className="list-decimal space-y-3 pl-7 text-xl leading-9">

          <li>కింద ఉన్న ఫిర్యాదు లింక్‌పై క్లిక్ చేయండి.</li>

          <li>పోర్టల్‌లో అందుబాటులో ఉన్న సూచనలను పాటించండి.</li>

          <li>
            మీ సమస్య, గ్రామం, మండలం మరియు జిల్లా
            వివరాలను స్పష్టంగా తెలియజేయండి.
          </li>

          <li>
            అవసరమైతే, పోర్టల్ అనుమతించిన ఆధారాలను
            జత చేయండి.
          </li>

          <li>
            ఫిర్యాదు రసీదు లేదా రిఫరెన్స్ నంబర్
            అందితే భద్రపరచుకోండి.
          </li>

        </ol>

        <a
          href="https://ps.janasenaparty.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-3 rounded-xl bg-red-700 px-5 py-5 text-center text-2xl font-bold text-white shadow-md transition hover:bg-red-800"
        >
          ఆన్‌లైన్‌లో ఫిర్యాదు చేయండి
          <ExternalLink size={26} />
        </a>

      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-lg leading-8 text-slate-700">

        <p>
          ఇది జనసేన పార్టీకి సంబంధించిన ప్రజా సమస్యల పోర్టల్.
          సమస్య పరిష్కారానికి పట్టే సమయం నిర్ధారించబడలేదు.
          ఇది ప్రభుత్వ ఫిర్యాదు వ్యవస్థకు లేదా సమాచార హక్కు
          చట్టానికి ప్రత్యామ్నాయం కాదు.
        </p>

        <p className="mt-2">
          ఫిర్యాదు చేసేటప్పుడు అవసరమైన వ్యక్తిగత
          సమాచారాన్ని మాత్రమే అందించండి.
        </p>

      </section>

    </div>
  );
}
