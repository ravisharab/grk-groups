import { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';

const schemes = [
 ['పింఛన్లు','వృద్ధులు, వితంతువులు, దివ్యాంగులు','వయస్సు, ఆదాయం, ఇతర అర్హతల వివరాలు తెలుసుకోండి.','వయస్సు లేదా సంబంధిత ధ్రువపత్రాలు','గ్రామ సచివాలయం'],
 ['రైతుల సంక్షేమం','రైతులు, వ్యవసాయ కుటుంబాలు','పంట సహాయం, బీమా, వ్యవసాయ సేవల గురించి అడగండి.','భూమి లేదా సాగుకు సంబంధించిన రికార్డులు','వ్యవసాయ శాఖ'],
 ['ఉప్పు కార్మికుల సంక్షేమం','ఉప్పు సాగుదారులు, కార్మికులు','వర్తించే కార్మిక సంక్షేమం, భద్రత, బీమా, ఉపాధి సహాయం గురించి అడగండి.','వృత్తి లేదా ఉపాధి వివరాలు','కార్మిక శాఖ / గ్రామ సచివాలయం'],
 ['వైద్య సేవలు','అర్హులైన కుటుంబాలు','ప్రభుత్వ వైద్య సేవలు, ఆరోగ్య పథకాల అర్హత తెలుసుకోండి.','కుటుంబ వివరాలు, అవసరమైన వైద్య రికార్డులు','ప్రభుత్వ ఆరోగ్య కేంద్రం'],
 ['విద్యార్థుల ఉపకార వేతనాలు','విద్యార్థులు','తరగతి, ఆదాయం, ఇతర అర్హతల ఆధారంగా సహాయం గురించి అడగండి.','విద్య, ఆదాయ ధ్రువపత్రాలు అవసరమైతే','పాఠశాల / కళాశాల'],
 ['గృహ నిర్మాణ సహాయం','ఇల్లు అవసరమైన కుటుంబాలు','గృహ నిర్మాణ పథకాల ప్రస్తుత అర్హతలు తెలుసుకోండి.','నివాసం, కుటుంబం, భూమి వివరాలు అవసరమైతే','గ్రామ సచివాలయం'],
 ['మహిళల సంక్షేమం','మహిళలు, స్వయం సహాయక సంఘాలు','శిక్షణ, రుణాలు, ఉపాధి సహాయం గురించి అడగండి.','సంఘ సభ్యత్వం లేదా వృత్తి వివరాలు అవసరమైతే','మండల అభివృద్ధి కార్యాలయం'],
 ['ఉపాధి హామీ','గ్రామీణ కార్మికులు','జాబ్ కార్డు, పని కోరే విధానం గురించి తెలుసుకోండి.','కుటుంబం, నివాస వివరాలు','గ్రామ పంచాయతీ'],
 ['రేషన్ కార్డు','అర్హులైన కుటుంబాలు','కొత్త కార్డు, మార్పులు, సరుకుల వివరాలు అడగండి.','కుటుంబం, నివాస వివరాలు','గ్రామ సచివాలయం / పౌర సరఫరాల శాఖ'],
 ['యువతకు ఉపాధి','ఉద్యోగం కోరే యువత','నైపుణ్య శిక్షణ, ఉద్యోగ అవకాశాల గురించి అడగండి.','విద్యార్హత వివరాలు','నైపుణ్యాభివృద్ధి / ఉపాధి కార్యాలయం'],
 ['చిన్న వ్యాపారాలకు సహాయం','స్వయం ఉపాధి కోరేవారు','శిక్షణ, రుణాలు, వర్తించే ఆర్థిక సహాయం గురించి తెలుసుకోండి.','వ్యాపార ప్రణాళిక, అవసరమైన ధ్రువపత్రాలు','జిల్లా పరిశ్రమల కేంద్రం'],
 ['దివ్యాంగుల సంక్షేమం','దివ్యాంగులు','సహాయక పరికరాలు, విద్య, ఉపాధి, సంక్షేమ సేవల గురించి అడగండి.','దివ్యాంగత్వ ధ్రువపత్రం అవసరమైతే','దివ్యాంగుల సంక్షేమ శాఖ'],
];
export default function WelfareSchemes() {
 const [query,setQuery]=useState('');
 const [open,setOpen]=useState<number|null>(null);
 const filtered=schemes.map((s,i)=>({s,i})).filter(({s})=>s.join(' ').includes(query.trim()));
 return <section lang="te" className="mt-6 space-y-4 rounded-2xl border border-[#E8D9AE] bg-[#FAF8F0] p-4 text-lg leading-relaxed">
 <h3 className="text-2xl font-bold text-[#101C32]">ప్రభుత్వ సంక్షేమ పథకాలు</h3>
 <p>మీకు సంబంధించిన సహాయం గురించి తెలుసుకోండి. వివరాలు చూడటానికి కింద ఉన్న అంశాన్ని నొక్కండి.</p>
 <label className="block font-bold" htmlFor="welfare-search">పథకం కోసం వెతకండి</label>
 <div className="flex items-center gap-2 rounded-lg border border-[#C9A227] bg-white p-3"><Search size={24} aria-hidden="true"/><input id="welfare-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="ఉదా: రైతులు, పింఛన్లు" className="min-w-0 flex-1 bg-white text-lg outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"/></div>
 <div className="grid gap-3 sm:grid-cols-2">{filtered.map(({s,i})=><div key={i} className="rounded-xl border border-[#DCC88C] bg-white p-3"><button type="button" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)} className="min-h-12 w-full text-left text-xl font-bold text-[#101C32] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]">{s[0]} {open===i?'−':'+'}</button><p>{s[1]}</p>{open===i&&<div className="mt-3 space-y-3 border-t border-[#E8D9AE] pt-3"><p>{s[2]}</p><p><strong>అవసరం కావచ్చిన పత్రాలు:</strong> {s[3]}</p><p><strong>ఎక్కడ అడగాలి:</strong> {s[4]}</p><p>అర్హతలు, పత్రాలు, దరఖాస్తు గడువు అధికారుల వద్ద నిర్ధారించుకోండి.</p></div>}</div>)}</div>
 {!filtered.length&&<p role="status">మీరు వెతికిన వివరాలు కనిపించలేదు.</p>}
 <div className="flex flex-wrap gap-3"><a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#14213D] p-3 font-bold text-white">ప్రభుత్వ పథకాలు వెతకండి <ExternalLink size={20}/></a><a href="https://bapatla.ap.gov.in/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F] p-3 font-bold text-[#101C32]">జిల్లా అధికారిక వెబ్‌సైట్ <ExternalLink size={20}/></a></div>
 <p className="rounded-lg bg-amber-100 p-3 text-amber-950">ఇవి సహాయం గురించి తెలుసుకునే విభాగాలు మాత్రమే. ప్రస్తుతం అమలులో ఉన్న నిర్దిష్ట పథకాలు, మొత్తాలు, అర్హతలు ఇంకా నిర్ధారించాల్సి ఉంది. ఈ వెబ్‌సైట్ ద్వారా దరఖాస్తు ప్రభుత్వానికి పంపబడదు. ఆధార్, బ్యాంకు వివరాలు ఇక్కడ ఇవ్వవద్దు.</p>
 </section>;
}
