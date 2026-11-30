import { useState } from 'react';
import { Phone, Mail, ExternalLink, Search } from 'lucide-react';

type Officer = { role: string; area: string; work: string; name?: string; phone?: string; email?: string; source?: string };
const officers: Officer[] = [
 {role:'గ్రామ సర్పంచ్',area:'గ్రామం',work:'గ్రామ అభివృద్ధి, స్థానిక సమస్యలు'},
 {role:'పంచాయతీ కార్యదర్శి',area:'గ్రామం',work:'గ్రామ నిధులు, రోడ్లు, కాలువలు, వీధి దీపాలు, పారిశుధ్యం'},
 {role:'గ్రామ రెవెన్యూ అధికారి (VRO)',area:'గ్రామం',work:'భూముల రికార్డులు, రెవెన్యూ సేవలు'},
 {role:'తహసీల్దార్ (MRO)',area:'మండలం',work:'భూమి సమస్యలు, రెవెన్యూ ధ్రువపత్రాలు'},
 {role:'మండల అభివృద్ధి అధికారి (MPDO)',area:'మండలం',work:'గ్రామ అభివృద్ధి పనులు, ఉపాధి హామీ'},
 {role:'మండల విద్యాధికారి (MEO)',area:'మండలం',work:'ప్రభుత్వ పాఠశాలలు, విద్య'},
 {role:'వైద్యాధికారి',area:'మండలం',work:'ప్రభుత్వ వైద్య సేవలు, ఆరోగ్యం'},
 {role:'జిల్లా పంచాయతీ అధికారి (DPO)',area:'జిల్లా',work:'పంచాయతీ పరిపాలన, గ్రామ నిధులు'},
 {role:'జిల్లా రెవెన్యూ అధికారి (DRO)',area:'జిల్లా',work:'జిల్లా రెవెన్యూ పరిపాలన, భూమి సమస్యలు',name:'శ్రీ జి. గంగాధర్ గౌడ్',phone:'08643228101',email:'drobapatla@gmail.com',source:'https://bapatla.ap.gov.in/divisions/collectorate/'},
 {role:'జిల్లా కలెక్టర్',area:'జిల్లా',work:'జిల్లా స్థాయి సమస్యలు, పరిష్కారం కోసం వినతులు',name:'డా. వి. వినోద్ కుమార్, IAS',phone:'08643228101',email:'collector-bapatla@ap.gov.in',source:'https://bapatla.ap.gov.in/whoswho/sri-dr-v-vinod-kumar-ias/'}
];
const areas=['అందరూ','గ్రామం','మండలం','జిల్లా'];

const searchTerms = [
  { telugu: 'భూమి', aliases: ['bhumi','bhoomi','land','property'], roles: ['VRO','MRO','DRO'] },
  { telugu: 'రోడ్లు', aliases: ['roadlu','roads','road','rodlu'], roles: ['పంచాయతీ కార్యదర్శి'] },
  { telugu: 'తాగునీరు', aliases: ['neeru','niru','water','taguneeru','drinking water'], roles: ['పంచాయతీ కార్యదర్శి'] },
  { telugu: 'కాలువలు', aliases: ['kaluvalu','kalvalu','drainage','drains'], roles: ['పంచాయతీ కార్యదర్శి'] },
  { telugu: 'వీధి దీపాలు', aliases: ['lights','streetlights','deepalu','street lights'], roles: ['పంచాయతీ కార్యదర్శి'] },
  { telugu: 'పారిశుధ్యం', aliases: ['sanitation','garbage','chetta','parisudhyam','cleaning'], roles: ['పంచాయతీ కార్యదర్శి'] },
  { telugu: 'గ్రామ నిధులు', aliases: ['funds','money','nidhulu','dabbu'], roles: ['పంచాయతీ కార్యదర్శి','DPO'] },
  { telugu: 'గ్రామ ఖర్చులు', aliases: ['expenses','expenditure','karchulu','kharchulu'], roles: ['పంచాయతీ కార్యదర్శి','DPO'] },
  { telugu: 'ఆరోగ్యం', aliases: ['health','doctor','arogyam','hospital','medical'], roles: ['వైద్యాధికారి'] },
  { telugu: 'విద్య', aliases: ['education','school','vidya','teacher'], roles: ['MEO'] },
  { telugu: 'ఉపాధి హామీ', aliases: ['employment','upadhi','nrega','mgnrega'], roles: ['MPDO'] },
  { telugu: 'సర్పంచ్', aliases: ['sarpanch','president'], roles: ['గ్రామ సర్పంచ్'] },
  { telugu: 'పంచాయతీ', aliases: ['panchayat','panchayati','secretary'], roles: ['పంచాయతీ కార్యదర్శి','DPO'] },
  { telugu: 'కలెక్టర్', aliases: ['collector','district collector'], roles: ['జిల్లా కలెక్టర్'] },
  { telugu: 'తహసీల్దార్', aliases: ['tahsildar','mro','tehsildar'], roles: ['MRO'] },
  { telugu: 'గ్రామ అభివృద్ధి', aliases: ['development','abhivrudhi','village development'], roles: ['MPDO','గ్రామ సర్పంచ్'] },
];

function matchesOfficer(officer: Officer, query: string) {
  const q = query.trim().toLowerCase();

  if (!q) return true;

  const text =
    (officer.role + ' ' + officer.work + ' ' +
    (officer.name || '')).toLowerCase();

  if (text.includes(q)) return true;

  return searchTerms.some(term =>
    (
      term.telugu.includes(q) ||
      term.aliases.some(alias => alias.includes(q))
    ) &&
    term.roles.some(role => officer.role.includes(role))
  );
}

export default function GovernmentOfficialsDirectory(){
 const [area,setArea]=useState(areas[0]);
 const [query,setQuery]=useState('');
 const filtered = officers.filter(o =>
    (area === areas[0] || o.area === area) &&
    matchesOfficer(o, query)
  );

  const suggestions = query.trim()
    ? searchTerms.filter(term =>
        term.telugu.includes(query.trim()) ||
        term.aliases.some(alias =>
          alias.includes(query.trim().toLowerCase())
        )
      )
    : [];
 return <section lang="te" className="mt-5 space-y-4 rounded-xl border border-[#E8D9AE] bg-[#FAF8F0] p-4 text-lg leading-relaxed">
 <h3 className="text-2xl font-bold text-[#101C32]">ఏ సమస్యకు ఎవరిని సంప్రదించాలి?</h3>
 <label className="block font-semibold">అధికారి లేదా సమస్య వెతకండి</label>
 <div className="flex items-center gap-2 rounded-lg border border-[#C9A227] bg-white p-3"><Search aria-hidden="true" size={24}/><input aria-label="అధికారి లేదా సమస్య వెతకండి" className="min-w-0 flex-1 outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]" value={query} onChange={e=>setQuery(e.target.value)} placeholder="ఉదా: bhumi, roads, భూమి"/></div>
 
 <p className="text-base text-[#14213D]">
   తెలుగు కీబోర్డ్ లేకపోయినా English అక్షరాలతో వెతకవచ్చు.
 </p>

 {suggestions.length > 0 && (
   <div className="space-y-2 rounded-lg border border-[#E8D9AE] bg-white p-3">
     <p className="font-bold text-[#101C32]">
       తెలుగు పదాన్ని ఎంచుకోండి
     </p>

     {suggestions.map(term => (
       <button
         type="button"
         key={term.telugu}
         onClick={() => {
           setQuery(term.telugu);
           setArea(areas[0]);
         }}
         className="block w-full rounded-lg bg-[#FAF8F0] p-3 text-left text-xl font-semibold text-[#101C32] hover:bg-[#F1EBDD]"
       >
         {term.telugu}
       </button>
     ))}
   </div>
 )}

 <div className="space-y-2">
   <p className="font-bold text-[#101C32]">
     మీ సమస్యను ఎంచుకోండి
   </p>

   <div className="flex flex-wrap gap-2">
     {searchTerms.map(term => (
       <button
         type="button"
         key={term.telugu}
         onClick={() => {
           setQuery(term.telugu);
           setArea(areas[0]);
         }}
         className="rounded-lg border border-[#DCC88C] bg-white px-3 py-2 font-semibold text-[#101C32] hover:bg-[#F1EBDD]"
       >
         {term.telugu}
       </button>
     ))}

     <button
       type="button"
       onClick={() => {
         setQuery('');
         setArea(areas[0]);
       }}
       className="rounded-lg bg-[#14213D] px-4 py-2 font-bold text-white"
     >
       అన్నీ చూపించండి
     </button>
   </div>
 </div>

 <div className="flex flex-wrap gap-2">{areas.map(a=><button type="button" key={a} aria-pressed={area===a} onClick={()=>setArea(a)} className={`rounded-lg border border-[#1E3A5F] px-4 py-3 font-bold ${area===a?'bg-[#14213D] text-white':'bg-white text-[#101C32]'}`}>{a}</button>)}</div>
 {filtered.length===0&&<p role="status">మీరు వెతికిన సమాచారం దొరకలేదు.</p>}
 <div className="grid gap-3 md:grid-cols-2">{filtered.map(o=><article key={o.role} className="min-w-0 space-y-2 rounded-xl border border-[#E8D9AE] bg-white p-4">
 <h4 className="text-xl font-bold text-[#101C32]">{o.role}</h4><p className="text-base text-slate-700">{o.area} స్థాయి</p>{o.name&&<p className="font-bold">{o.name}</p>}<p>{o.work}</p>
 {o.phone?<a className="flex min-h-12 items-center gap-2 rounded-lg bg-[#14213D] p-3 font-bold text-white" href={`tel:+91${o.phone.slice(1)}`}><Phone size={22}/>{o.phone}</a>:<p className="text-base text-slate-700">ఫోన్ నంబర్ నిర్ధారించాల్సి ఉంది</p>}
 {o.email&&<a className="flex items-start gap-2 break-all text-[#101C32] underline" href={`mailto:${o.email}`}><Mail className="shrink-0" size={22}/>{o.email}</a>}
 {o.source&&<><p className="text-base">పరిశీలించిన తేదీ: 30-11-2026</p><a className="inline-flex items-center gap-2 text-[#101C32] underline" href={o.source} target="_blank" rel="noopener noreferrer">అధికారిక వివరాలు <ExternalLink size={18}/></a></>}
 </article>)}</div>
 <a href="https://bapatla.ap.gov.in/contact-directory/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] p-3 font-bold text-white">జిల్లా అధికారుల పూర్తి వివరాలు <ExternalLink size={20}/></a>
 <p className="text-base text-slate-700">అధికారులు మారవచ్చు. సంప్రదించే ముందు అధికారిక వివరాలు పరిశీలించండి. సోపిరాలకు సంబంధించిన స్థానిక కార్యాలయ పరిధి, సంప్రదింపు వివరాలు ఇంకా నిర్ధారించాల్సి ఉంది.</p>
 </section>;
}
