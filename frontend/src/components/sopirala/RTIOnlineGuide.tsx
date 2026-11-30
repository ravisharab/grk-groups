import { FileText, ExternalLink, CheckCircle, Clock } from 'lucide-react';

export default function RTIOnlineGuide() {
  const topics = [
    'గ్రామానికి వచ్చిన ప్రభుత్వ నిధులు',
    'గ్రామంలో చేసిన ఖర్చులు',
    'అభివృద్ధి పనుల వివరాలు',
    'కాంట్రాక్టర్లు, బిల్లులు, చెల్లింపులు',
    'ప్రభుత్వ పథకాల లబ్ధిదారుల వెల్లడించదగిన వివరాలు',
    'పంచాయతీ ఆడిట్ నివేదికలు',
  ];

  const linkClass =
    'flex items-center justify-center gap-2 rounded-xl px-5 py-4 text-center text-xl font-bold transition hover:opacity-90';

  return (
    <div className="mt-5 space-y-4">

      <header className="rounded-xl bg-[#14213D] p-5 text-center">
        <FileText size={36} className="mx-auto mb-3 text-amber-300" />

        <h2 className="text-3xl font-bold text-amber-300">
          సమాచార హక్కు చట్టం – RTI
        </h2>

        <p className="mt-2 text-xl leading-8 text-white">
          ప్రభుత్వ సమాచారాన్ని అడగడం మన హక్కు
        </p>
      </header>

      <section className="rounded-xl border border-[#E8D9AE] bg-[#FAF8F0] p-4">
        <h3 className="mb-3 text-2xl font-bold text-[#101C32]">
          RTI ద్వారా ఏ సమాచారం అడగవచ్చు?
        </h3>

        {topics.map(topic => (
          <div key={topic}
            className="flex items-start gap-3 py-2 text-xl leading-8">
            <CheckCircle
              size={22}
              className="mt-1 shrink-0 text-[#1E3A5F]"
            />
            <span>{topic}</span>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-xl border border-[#E8D9AE] p-4">
        <h3 className="text-2xl font-bold text-[#101C32]">
          ఆన్‌లైన్‌లో RTI దరఖాస్తు / ఫిర్యాదు
        </h3>

        <p className="text-xl leading-9">
          ఆంధ్రప్రదేశ్ ప్రభుత్వ అధికారిక పోర్టల్ ద్వారా
          RTI దరఖాస్తు చేయండి.
        </p>

        <a
          href="https://rtionline.ap.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + ' bg-[#14213D] text-white'}
        >
          ఆన్‌లైన్‌లో RTI దరఖాస్తు చేయండి
          <ExternalLink size={22} />
        </a>

        <a
          href="https://rtionline.ap.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + ' bg-blue-800 text-white'}
        >
          RTI ఫిర్యాదు / అప్పీల్ చేయండి
          <ExternalLink size={22} />
        </a>

        
        <a
          href="https://rtionline.gov.in/index.php"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + ' bg-blue-800 text-white'}
        >
          కేంద్ర ప్రభుత్వ RTI పోర్టల్
          <ExternalLink size={22} />
        </a>

        <p className="text-lg leading-8 text-slate-600">
          కేంద్ర ప్రభుత్వ శాఖలకు సంబంధించిన సమాచారం కోసం
          ఈ పోర్టల్ ద్వారా RTI దరఖాస్తు లేదా మొదటి అప్పీల్ చేయవచ్చు.
          గ్రామ పంచాయతీ మరియు రాష్ట్ర ప్రభుత్వ శాఖలకు
          సంబంధించిన దరఖాస్తులు ఈ పోర్టల్ ద్వారా చేయకూడదు.
        </p>

        <a
          href="https://sic.ap.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass + ' border border-[#C9A227] text-[#101C32]'}
        >
          రాష్ట్ర సమాచార కమిషన్
          <ExternalLink size={22} />
        </a>

        <p className="text-lg leading-8 text-slate-600">
          పోర్టల్‌లో సంబంధిత దరఖాస్తు, అప్పీల్ లేదా
          ఫిర్యాదు ఎంపికను ఎంచుకోండి.
          గ్రామ పంచాయతీ అందుబాటులో లేకపోతే సంబంధిత
          ప్రజా సమాచార అధికారికి లిఖితపూర్వకంగా దరఖాస్తు ఇవ్వండి.
        </p>
      </section>

      <section className="rounded-xl border border-[#E8D9AE] bg-[#FAF8F0] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Clock size={26} className="text-[#1E3A5F]" />
          <h3 className="text-2xl font-bold text-[#101C32]">
            సమాచారం ఎన్ని రోజుల్లో వస్తుంది?
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-lg bg-white p-4">
            <p className="text-3xl font-bold text-[#101C32]">
              30 రోజులు
            </p>
            <p className="mt-2 text-lg">సాధారణ సమాచారం</p>
          </div>

          <div className="rounded-lg bg-white p-4">
            <p className="text-3xl font-bold text-[#101C32]">
              48 గంటలు
            </p>
            <p className="mt-2 text-lg">
              ప్రాణం లేదా వ్యక్తిగత స్వేచ్ఛకు సంబంధించిన సమాచారం
            </p>
          </div>
        </div>

        <p className="mt-4 text-xl leading-9">
          నిర్ణీత సమయంలో సమాచారం రాకపోయినా లేదా
          సమాధానం సంతృప్తికరంగా లేకపోయినా మొదటి అప్పీల్ చేయవచ్చు.
          చట్టంలో పేర్కొన్న సందర్భాల్లో సమాచార కమిషన్‌కు
          ఫిర్యాదు చేయవచ్చు.
        </p>
      </section>

      <section className="rounded-xl bg-[#14213D] p-4 text-center">
        <h3 className="text-2xl font-bold text-amber-300">
          RTI దరఖాస్తు తయారు చేయండి
        </h3>

        <p className="mt-2 text-xl leading-8 text-white">
          కింది ఫారంలో మీ వివరాలను నమోదు చేసి
          తెలుగులో దరఖాస్తును తయారు చేసుకోండి.
        </p>
      </section>

    </div>
  );
}
