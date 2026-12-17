import UpscNotification from '../../components/sopirala/UpscNotification';
import PanchayatFacilities from '../../components/sopirala/PanchayatFacilities';
import { Megaphone } from 'lucide-react';
import JanaSenaComplaint from '../../components/sopirala/JanaSenaComplaint';
import RTIOnlineGuide from '../../components/sopirala/RTIOnlineGuide';
import AnnualFinanceDashboard from '../../components/sopirala/AnnualFinanceDashboard';
import LatestTenders from '../../components/sopirala/LatestTenders';
import VillageFinance from '../../components/sopirala/VillageFinance';
import WelfareSchemes from '../../components/sopirala/WelfareSchemes';
import GovernmentOfficialsDirectory from '../../components/sopirala/GovernmentOfficialsDirectory';
import CollectorPetitionGenerator from '../../components/sopirala/CollectorPetitionGenerator';
import RTILetterGenerator from '../../components/sopirala/RTILetterGenerator';
import { useState, useRef, useEffect } from 'react';
import RTIAnnouncement from './RTIAnnouncement';
import { IndianRupee, Wallet, Gift, Phone, FileText, MessageSquare, BookOpen, Dumbbell, HeartPulse, ExternalLink, X } from 'lucide-react';

const sections = [
 { icon: IndianRupee, title: 'మన ఊరికి ఎంత డబ్బు వచ్చింది?', details: ['చినగంజాం పంచాయతీకి వచ్చిన నిధులు, సోపిరాలకు కేటాయించిన నిధులు వేర్వేరుగా తెలుసుకోవాలి.', 'ప్రభుత్వ లెక్కల్లో ఆర్థిక సంవత్సరం, పంచాయతీ ఎంచుకుని ఆదాయ వ్యయ వివరాలు చూడండి.', 'గ్రామానికి సంబంధించిన ప్రత్యేక లెక్కలు లేకపోతే పనుల వారీగా రికార్డులు అడగండి.'], url: 'https://egramswaraj.gov.in/' },
 { icon: Wallet, title: 'వచ్చిన డబ్బు దేనికి ఖర్చు చేశారు?', details: ['రోడ్లు, కాలువలు, తాగునీరు, వీధి దీపాలు, పారిశుధ్యం కోసం చేసిన ఖర్చులు తెలుసుకుందాం.', 'పని పేరు, మంజూరైన మొత్తం, చెల్లించిన మొత్తం, పని పూర్తయిందా అనే వివరాలు అడగండి.'], url: 'https://egramswaraj.gov.in/' },
 { icon: Gift, title: 'ప్రభుత్వం నుంచి మనకు ఏమి వస్తాయి?', details: ['పింఛన్లు, ఉపాధి హామీ, గృహ నిర్మాణ సహాయం, విద్యార్థుల ఉపకార వేతనాలు, రైతుల సంక్షేమ పథకాల గురించి తెలుసుకోండి.', 'ప్రస్తుత అర్హతలు, దరఖాస్తు విధానం కోసం గ్రామ సచివాలయాన్ని సంప్రదించండి.'] },
 { icon: Phone, title: 'మన సమస్య ఎవరికి చెప్పాలి?', details: ['పంచాయతీ కార్యదర్శి: గ్రామ నిధులు, పారిశుధ్యం.', 'గ్రామ రెవెన్యూ అధికారి: భూముల రికార్డులు.', 'తహసీల్దార్: భూమి, రెవెన్యూ సమస్యలు.', 'మండల అభివృద్ధి అధికారి: గ్రామాభివృద్ధి.', 'జిల్లా కలెక్టర్: జిల్లా స్థాయి సమస్యలు.', 'అధికారుల ఫోన్ నంబర్లు నిర్ధారించిన తరువాత ప్రచురిస్తాము.'], url: 'https://bapatla.ap.gov.in/' },
 { icon: FileText, title: 'RTI దరఖాస్తు మరియు ఫిర్యాదు చేయండి', details: ['సమాచార హక్కు చట్టం ద్వారా భారతీయ పౌరులు ప్రభుత్వ రికార్డులు అడగవచ్చు.', 'తెలుగులో దరఖాస్తు రాయవచ్చు. సమాచారం ఎందుకు కావాలో చెప్పాల్సిన అవసరం లేదు.', 'సాధారణంగా 30 రోజుల్లో సమాధానం ఇవ్వాలి. సమాధానం రాకపోతే మొదటి అప్పీల్ చేయవచ్చు.', 'సంబంధిత సమాచార అధికారి, రుసుము వివరాలు నిర్ధారించుకుని దరఖాస్తు ఇవ్వండి.'] },
 { icon: MessageSquare, title: 'కలెక్టర్‌కు ఫిర్యాదు ఎలా చేయాలి?', details: ['సమస్య, ప్రదేశం, తేదీ, ఆధారాలు, కోరుతున్న పరిష్కారం స్పష్టంగా రాయండి.', 'సంబంధిత కార్యాలయంలో వినతిపత్రం ఇచ్చి రసీదు తీసుకోండి.'], url: 'https://bapatla.ap.gov.in/' },
 { icon: BookOpen, title: "మన సోపిరాలకు గ్రంథాలయం అవసరం", details: ["నేటి విద్యార్థులే రేపటి మేధావులు.","ప్రస్తుతం మన సోపిరాల గ్రామంలో విద్యార్థులు, యువత మరియు గ్రామ ప్రజలందరికీ ఉపయోగపడే విధంగా సకల సౌకర్యాలతో కూడిన గ్రంథాలయం అందుబాటులో లేదు.","విద్యార్థులు ఉన్నత విద్యను అభ్యసించడానికి, యువత పోటీ పరీక్షలకు సిద్ధమవడానికి మరియు గ్రామ ప్రజలు తమ విజ్ఞానాన్ని పెంపొందించుకోవడానికి ఒక మంచి గ్రంథాలయం ఎంతో అవసరం.","ప్రభుత్వ నిధులు, గ్రామ పంచాయతీ సహకారం మరియు దాతల సహాయంతో ఆధునిక ప్రజా గ్రంథాలయాన్ని ఏర్పాటు చేయాలని కోరుతున్నాము.","పాఠశాల మరియు కళాశాల విద్యార్థులకు అవసరమైన పుస్తకాలు అందుబాటులో ఉంచడం.","గ్రూప్స్, పోలీస్, బ్యాంకింగ్, రైల్వే మరియు ఇతర పోటీ పరీక్షలకు సంబంధించిన పుస్తకాలు ఏర్పాటు చేయడం.","పిల్లలకు కథల పుస్తకాలు మరియు విజ్ఞానశాస్త్ర పుస్తకాలు అందించడం.","తెలుగు, ఆంగ్ల దినపత్రికలు మరియు వారపత్రికలు అందుబాటులో ఉంచడం.","ప్రశాంతమైన వాతావరణంలో చదువుకోవడానికి అవసరమైన సౌకర్యాలు కల్పించడం.","కంప్యూటర్లు, ఇంటర్నెట్ మరియు డిజిటల్ గ్రంథాలయం ఏర్పాటు చేయడం.","విద్యార్థులకు ఉచిత విద్యా మార్గదర్శకత్వం అందించడం.","యువతకు ఉద్యోగ అవకాశాలు మరియు వృత్తి నైపుణ్యాలపై అవగాహన కల్పించడం.","మహిళలు, వృద్ధులు మరియు గ్రామ ప్రజలందరికీ గ్రంథాలయం అందుబాటులో ఉంచడం.","గ్రంథాలయం ఏర్పాటు చేయడం నేటి తరానికి మాత్రమే కాకుండా భవిష్యత్ తరాలకు కూడా అందించే అమూల్యమైన సంపద.","అవసరమైన ప్రభుత్వ నిధులు మంజూరు చేసే అవకాశాలను పరిశీలించాలని సంబంధిత అధికారులను కోరుతున్నాము.","ఒక గ్రంథాలయం – వేల జీవితాలకు వెలుగు.","చదువుకున్న గ్రామం – చైతన్యవంతమైన సమాజం – అభివృద్ధి చెందిన సోపిరాల.","ప్రస్తుత స్థితి: గ్రామాభివృద్ధి ప్రతిపాదన."] },
 { icon: Dumbbell, title: 'మన సోపిరాలకు వ్యాయామశాల అవసరం', details: ['ప్రస్తుతం మన సోపిరాల గ్రామంలో యువతకు, మహిళలకు మరియు వృద్ధులకు అవసరమైన వ్యాయామ పరికరాలు అందుబాటులో లేవు.', 'పోలీస్, ఆర్మీ, నేవీ, ఎయిర్‌ఫోర్స్ వంటి ఉద్యోగాలకు సిద్ధమయ్యే యువతకు శారీరక శిక్షణ కేంద్రం అవసరం.', 'యువత కోసం ఆధునిక వ్యాయామ పరికరాలు ఏర్పాటు చేయాలి.', 'మహిళలకు సురక్షితమైన వ్యాయామ సౌకర్యాలు కల్పించాలి.', 'వృద్ధులకు వయస్సుకు తగిన వ్యాయామ పరికరాలు ఏర్పాటు చేయాలి.', 'నడక మరియు పరుగుల కోసం అనువైన మైదానం ఏర్పాటు చేయాలి.', 'గ్రామ పంచాయతీ నిధులు మరియు ప్రభుత్వ పథకాల ద్వారా ప్రజా వ్యాయామశాల ఏర్పాటు చేసే అవకాశాలను పరిశీలించాలని అధికారులను కోరుతున్నాము.', 'ఆరోగ్యవంతమైన యువత – ఆరోగ్యవంతమైన గ్రామం – అభివృద్ధి చెందిన సోపిరాల.', 'ప్రస్తుత స్థితి: గ్రామాభివృద్ధి ప్రతిపాదన.'] },
 { icon: HeartPulse, title: "ఆరోగ్య సోపిరాల – ఆరోగ్యమే మహాభాగ్యం", details: ["మన సోపిరాల సముద్ర తీర ప్రాంతంలో ఉన్న గ్రామం. ఉప్పు సాగు మన గ్రామ ప్రత్యేకత. అయితే మన ఆహారంలో ఉప్పు వినియోగం ఎక్కువగా ఉన్నట్లు స్థానికంగా గమనిస్తున్నాము.","గ్రామ ప్రజల్లో అధిక రక్తపోటు, మధుమేహం, మోకాళ్ల నొప్పులు, కీళ్ల సమస్యలపై ఆరోగ్య అవగాహన పెంచాల్సిన అవసరం ఉంది.","వైద్యులు, పోషకాహార నిపుణులు మరియు ఫిజియోథెరపీ నిపుణులతో ఆరోగ్య అవగాహన కార్యక్రమాలు నిర్వహించాలని ప్రతిపాదిస్తున్నాము.","పెద్దలు రోజుకు అన్ని ఆహార పదార్థాలలో కలిపి 5 గ్రాముల కంటే తక్కువ ఉప్పు తీసుకోవాలని ప్రపంచ ఆరోగ్య సంస్థ సూచిస్తుంది.","రక్తపోటు మరియు మధుమేహ నివారణ, నియంత్రణపై అవగాహన కల్పించడం.","మోకాళ్ల నొప్పులు మరియు కీళ్ల సమస్యలపై వైద్యుల సూచనలు అందించడం.","తక్కువ ఖర్చుతో ఆరోగ్యకరమైన పౌష్టికాహారం తీసుకునే విధానాన్ని తెలియజేయడం.","యువత, మహిళలు మరియు వృద్ధులకు వయస్సుకు తగిన సురక్షితమైన వ్యాయామాలపై అవగాహన కల్పించడం.","ఉచిత వైద్య శిబిరాలు, రక్తపోటు మరియు మధుమేహ పరీక్షలు నిర్వహించే అవకాశాలను పరిశీలించడం.","నెలకు ఒకసారి వైద్యులు మరియు పోషకాహార నిపుణులతో ఆరోగ్య అవగాహన కార్యక్రమం నిర్వహించేందుకు ప్రయత్నించడం.","గ్రామ పంచాయతీ, వైద్య ఆరోగ్య శాఖ మరియు స్వచ్ఛంద సంస్థల సహకారం కోరడం.","మంచి ఆహారం – మంచి అలవాట్లు – మంచి ఆరోగ్యం.","మన ఆరోగ్యం – మన బాధ్యత. ఆరోగ్యవంతమైన సోపిరాల – మనందరి లక్ష్యం.","ప్రస్తుత స్థితి: గ్రామ ఆరోగ్యాభివృద్ధి ప్రతిపాదన."] },
 { icon: Megaphone, title: 'జనసేన – ప్రజా సమస్యలు', details: [] },
];
const labels = ['గ్రామ నిధులు','గ్రామ ఖర్చులు','ప్రభుత్వ పథకాలు – గ్రామ సౌకర్యాలు','అధికారుల వివరాలు','సమాచార హక్కు – RTI','కలెక్టర్‌కు ఫిర్యాదు','గ్రంథాలయం – విద్యాభివృద్ధి','వ్యాయామశాల','ఆరోగ్యం','జనసేన – ప్రజా సమస్యలు'];

const tileColors = [
 'bg-amber-50 border-amber-200',
 'bg-blue-50 border-blue-200',
 'bg-green-50 border-green-200',
 'bg-indigo-50 border-indigo-200',
 'bg-orange-50 border-orange-200',
 'bg-cyan-50 border-cyan-200',
 'bg-purple-50 border-purple-200',
 'bg-pink-50 border-pink-200',
 'bg-teal-50 border-teal-200',
 'bg-red-50 border-red-200',
];

export default function SopiralaPage() {
 const [selected,setSelected] = useState<number | null>(null);
 const dialog = useRef<HTMLDialogElement>(null);
 const section = selected === null ? null : sections[selected];
 useEffect(() => {
   const el = dialog.current;
   if (selected !== null && el && !el.open) el.showModal();
 }, [selected]);
 return (
 <main lang="te" className="bg-[#FFFBEB] px-3 pb-3 pt-28 text-slate-800" style={{fontFamily:'"Noto Sans Telugu", sans-serif'}}>
 <div className="mx-auto max-w-[1600px] space-y-5">

<header className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-700 px-4 py-6 text-white shadow-xl">

  <div className="flex items-center justify-between gap-3 md:gap-8">

    {/* Village Image */}
    <div className="shrink-0">
      <img
        src="/images/sopirala/village.jpg"
        alt="మన సోపిరాల గ్రామం"
        className="h-20 w-20 rounded-2xl border-2 border-amber-300 object-cover shadow-xl transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28 md:h-40 md:w-52"
      />
    </div>

    {/* Village Title */}
    <div className="flex-1 text-center">

      <h1 className="text-2xl font-bold leading-relaxed text-amber-300 sm:text-4xl md:text-5xl">
        మన సోపిరాల
      </h1>

      <div className="mx-auto my-2 h-1 w-20 rounded-full bg-amber-400 md:w-40" />

      <p className="mt-2 text-xs leading-7 text-white md:text-lg">
        చినగంజాం మండలం • బాపట్ల జిల్లా • ఆంధ్రప్రదేశ్
      </p>

      <p className="mt-1 text-xs leading-7 text-amber-100 md:text-base">
        విద్య • ఆరోగ్యం • పారదర్శకత • అభివృద్ధి
      </p>

    </div>

    {/* Temple Image */}
    <div className="shrink-0">
      <img
        src="/images/sopirala/temple.jpg"
        alt="మన గ్రామ దేవాలయం"
        className="h-20 w-20 rounded-2xl border-2 border-amber-300 object-cover shadow-xl transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28 md:h-40 md:w-52"
      />
    </div>

  </div>

</header>

<RTIAnnouncement />
 <UpscNotification />
 <AnnualFinanceDashboard />
 <section aria-label="మనకు కావాల్సిన సమాచారం" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
 {sections.map((s,i)=>{return <button key={s.title} type="button" onClick={()=>setSelected(i)} className={`${tileColors[i]} flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-xl border-2 p-4 text-center text-xl font-bold leading-8 text-[#101C32] shadow-md transition-all duration-300 hover:brightness-105 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#1E3A5F]`}>{i === 9 ? <img src="/sopirala/janasena-portrait.webp" alt="జనసేన" className="h-14 w-14 shrink-0 rounded-full border-2 border-red-600 object-cover object-top" /> : <span
  aria-hidden="true"
  className="text-5xl leading-none"
>
  {['💰','📊','🏘️','🏛️','📜','📝','📚','🏋️','🏥','📢'][i]}
</span>}<span>{labels[i]}</span></button>;})}
 </section>
 <div className="rounded-xl bg-[#064E3B] p-3 text-center text-amber-200 text-sm leading-6">ప్రశ్నించడం మన హక్కు – అభివృద్ధి మన లక్ష్యం</div>
 <p className="text-center text-base leading-7 text-slate-600">ఇది ప్రభుత్వ అధికారిక వెబ్‌సైట్ కాదు. అధికారిక ఆధారాలు అందిన తరువాత మాత్రమే నిధుల వివరాలు ప్రచురిస్తాము.</p>
 </div>
 <dialog ref={dialog} onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}} aria-labelledby="sopirala-dialog-title" className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-[#E8D9AE] bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-black/60">
 {section && <div className="p-5"><div className="flex items-start justify-between gap-3"><h2 id="sopirala-dialog-title" className="text-3xl font-bold leading-relaxed text-[#101C32]">{section.title}</h2><button type="button" aria-label="మూసివేయండి" onClick={()=>dialog.current?.close()} className="rounded-lg bg-[#FAF8F0] p-2"><X size={24}/></button></div><ul className="mt-4 list-disc space-y-4 pl-6 text-[22px] leading-[1.9]">{section.details.map(d=><li key={d}>{d}</li>)}</ul>{selected === 9 && <JanaSenaComplaint />}{selected === 0 && <VillageFinance mode="funds" />}{selected === 1 && <VillageFinance mode="expenses" />}{selected === 2 && <><PanchayatFacilities /><WelfareSchemes /></>}{selected === 3 && <GovernmentOfficialsDirectory />}{selected === 4 && <><RTIOnlineGuide /><RTILetterGenerator /></>}{selected === 5 && <CollectorPetitionGenerator />}{section.url && <a href={section.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#14213D] px-5 py-3 text-xl font-bold text-white">ప్రభుత్వ సమాచారం చూడండి <ExternalLink size={16}/></a>}<button type="button" onClick={()=>dialog.current?.close()} className="mt-5 block rounded-lg border border-[#DCC88C] px-5 py-3 text-xl text-[#101C32]">మూసివేయండి</button></div>}
 </dialog>
 <LatestTenders /></main>
 );
}
