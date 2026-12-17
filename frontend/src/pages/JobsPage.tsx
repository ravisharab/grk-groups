import { useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness } from 'lucide-react';
import UpscNotification from '../components/sopirala/UpscNotification';
import './JobsPage.css';

const categories = [
  {
    title: 'కేంద్ర ప్రభుత్వ ఉద్యోగాలు',
    description: 'సివిల్ సర్వీసెస్, కేంద్ర శాఖల పోస్టులు, SSC పరీక్షలు.',
    portals: [
      { label: 'UPSC', url: 'https://www.upsc.gov.in/' },
      { label: 'SSC', url: 'https://ssc.gov.in/' },
    ],
  },
  {
    title: 'రాష్ట్ర ప్రభుత్వ ఉద్యోగాలు',
    description: 'ఆంధ్రప్రదేశ్, తెలంగాణ గ్రూప్ పరీక్షలు మరియు శాఖల నియామకాలు.',
    portals: [
      { label: 'APPSC', url: 'https://psc.ap.gov.in/' },
      { label: 'TGPSC', url: 'https://www.tgpsc.gov.in/' },
    ],
  },
  {
    title: 'బ్యాంకింగ్ ఉద్యోగాలు',
    description: 'ఉమ్మడి బ్యాంకు నియామకాలు, గ్రామీణ బ్యాంకుల పరీక్షలు మరియు ప్రభుత్వ, ప్రైవేట్ బ్యాంకుల ఉద్యోగ అవకాశాలు.',
    portals: [
      { label: 'IBPS', url: 'https://www.ibps.in/' },
      { label: 'SBI Careers', url: 'https://sbi.bank.in/web/careers/current-openings' },
      { label: 'Bank of Baroda', url: 'https://bankofbaroda.bank.in/career/current-opportunities' },
      { label: 'Union Bank of India', url: 'https://www.unionbankofindia.bank.in/en/common/human-resources' },
      { label: 'HDFC Bank', url: 'https://www.hdfc.bank.in/careers' },
      { label: 'ICICI Bank', url: 'https://careers.icici.bank.in/' },
      { label: 'Axis Bank', url: 'https://www.axis.bank.in/careers' },
      { label: 'Kotak Mahindra Bank', url: 'https://www.kotak.bank.in/en/about-us/careers.html' },
    ],
  },
  {
    title: 'రైల్వే ఉద్యోగాలు',
    description: 'టెక్నికల్, నాన్-టెక్నికల్ మరియు ప్రాంతీయ రైల్వే రిక్రూట్‌మెంట్ వివరాలు.',
    portals: [
      { label: 'RRB Secunderabad', url: 'https://rrbsecunderabad.gov.in/' },
    ],
  },
  {
    title: 'రక్షణ, పోలీస్ ఉద్యోగాలు',
    description: 'NDA, CDS, CAPF పరీక్షలు మరియు రాష్ట్ర పోలీస్ నియామకాలు.',
    portals: [
      { label: 'UPSC పరీక్షల క్యాలెండర్', url: 'https://www.upsc.gov.in/examination-calendar/' },
      { label: 'AP పోలీస్ నియామకాలు', url: 'https://slprb.ap.gov.in/' },
    ],
  },
  {
    title: 'బోధన ఉద్యోగాలు',
    description: 'పాఠశాల ఉపాధ్యాయ నియామకాలు, ఉపాధ్యాయ అర్హత పరీక్షల వివరాలు.',
    portals: [
      { label: 'CTET', url: 'https://ctet.nic.in/' },
      { label: 'AP School Education', url: 'https://cse.ap.gov.in/' },
    ],
  },
  {
    title: 'ఆరోగ్య రంగ ఉద్యోగాలు',
    description: 'ప్రభుత్వ ఆరోగ్య శాఖ నియామకాలు మరియు వైద్య సంస్థల ఉద్యోగాలు.',
    portals: [
      { label: 'AP ఆరోగ్య శాఖ', url: 'https://hmfw.ap.gov.in/' },
      { label: 'AIIMS నియామకాలు', url: 'https://www.aiimsexams.ac.in/' },
    ],
  },
  {
    title: 'ప్రైవేట్, ఐటీ ఉద్యోగాలు',
    description: 'సాఫ్ట్‌వేర్, డేటా, సపోర్ట్ మరియు ఇతర ప్రైవేట్ రంగ ఉద్యోగాల కోసం వెతకండి.',
    portals: [{ label: 'National Career Service', url: 'https://www.ncs.gov.in/' }],
  },
  {
    title: 'అప్రెంటిస్‌షిప్‌లు',
    description: 'విద్యార్థులు, కొత్త గ్రాడ్యుయేట్లు మరియు నైపుణ్య శిక్షణ అభ్యర్థులకు అవకాశాలు.',
    portals: [{ label: 'Apprenticeship India', url: 'https://www.apprenticeshipindia.gov.in/' }],
  },
];

const upscMessage = 'సోపిరాలలో అర్హత ఉన్న యువతీ యువకులందరూ ముందుగా UPSC సివిల్ సర్వీసెస్ పరీక్షపై దృష్టి పెట్టండి. ఆ తర్వాతే ఇతర ఉద్యోగ అవకాశాలపై దృష్టి పెట్టండి.';

export default function JobsPage() {
  const [marqueePaused, setMarqueePaused] = useState(false);

  return (
    <main lang="te" className="min-h-screen bg-[#FFFBEB] px-4 pb-28 pt-28 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-3xl border border-amber-400 bg-gradient-to-br from-emerald-950 to-emerald-800 p-6 text-amber-50 sm:p-10">
          <BriefcaseBusiness aria-hidden="true" className="mb-3 size-8 text-amber-300" />
          <h1 className="text-3xl font-black sm:text-5xl">ఉద్యోగాలు</h1>
          <div className="jobs-marquee mt-4 flex items-stretch overflow-hidden rounded-xl border border-amber-300 bg-emerald-950 text-lg font-bold leading-8 text-amber-200 shadow-[0_0_16px_rgba(252,211,77,0.25)] sm:text-xl">
            <div className="jobs-marquee-window min-w-0 flex-1 overflow-hidden py-3">
              <div className="jobs-marquee-track" data-paused={marqueePaused}>
                <p className="jobs-marquee-message">{upscMessage}</p>
                <p className="jobs-marquee-copy" aria-hidden="true">{upscMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMarqueePaused(paused => !paused)}
              className="jobs-marquee-control shrink-0 border-s border-amber-300/60 px-3 text-xs underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber-200 sm:text-sm"
            >
              {marqueePaused ? 'కొనసాగించండి' : 'ఆపండి'}
            </button>
          </div>
          <p className="mt-3 max-w-2xl leading-7">
            మీకు ఆసక్తి ఉన్న విభాగాన్ని ఎంచుకుని అధికారిక నోటిఫికేషన్లు, అర్హతలు, దరఖాస్తు గడువులు చూడండి.
          </p>
          <a href="#upsc-2027" className="mt-5 inline-flex rounded-lg bg-amber-300 px-4 py-2 font-bold text-emerald-950">
            UPSC 2027 వివరాలు
          </a>
        </header>

        <section aria-labelledby="job-categories" className="mt-8">
          <h2 id="job-categories" className="mb-4 text-2xl font-bold text-emerald-950">ఉద్యోగ విభాగాలు</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(category => (
              <li key={category.title} className="rounded-2xl border border-emerald-900/15 bg-white p-5">
                <h3 className="text-lg font-bold text-emerald-950">{category.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{category.description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.portals.map(portal => (
                    <li key={portal.url}>
  <a
    href={portal.url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 underline-offset-4 hover:underline"
  >
    {portal.label}
    <ArrowUpRight aria-hidden="true" size={14} />
  </a>
</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <div id="upsc-2027" className="mt-8 scroll-mt-28">
          <UpscNotification />
        </div>
      </div>
    </main>
  );
}
