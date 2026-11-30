import { useState } from 'react';

type Scope = 'village' | 'gp' | 'mandal';
const scopes: {id: Scope; label: string}[] = [{id:'village',label:'మన సోపిరాల'},{id:'gp',label:'చినగంజాం పంచాయతీ'},{id:'mandal',label:'చినగంజాం మండలం'}];
const tenders = [
 {id:'86438197',title:'ఇంటింటికీ తాగునీటి కుళాయిల ఏర్పాటు',place:'సోపిరాల',date:'2025-08-18',estimate:3400000,value:2738000,scope:'village',url:'https://www.andhrapradeshtenders.com/Inquiry.aspx?srno=88826596&svid=1'},
 {id:'169/2024-25',title:'తాగునీటి సరఫరా అభివృద్ధి',place:'సోపిరాల',date:'2025-04-23',estimate:4164000,value:3206000,scope:'village',url:'https://www.tenderdetail.com/Indian-Tenders/TenderNotice/48626589/cf367a70949db71d3adb3b7aa941bf3d'}
];
const money=(n:number)=>'₹'+n.toLocaleString('en-IN');
export default function LatestTenders(){
 const [scope,setScope]=useState<Scope>('village');
 const [query,setQuery]=useState('');
 const rows=tenders.filter(t=>(scope==='mandal'||scope==='gp'||t.scope==='village')&&`${t.title} ${t.place} ${t.id}`.includes(query.trim())).sort((a,b)=>b.date.localeCompare(a.date));
 return <section lang="te" className="mt-5 space-y-4 rounded-2xl border border-[#E8D9AE] bg-[#FAF8F0] p-4 text-lg text-slate-800">
 <header className="rounded-xl bg-[#101C32] p-4 text-white"><h2 className="text-2xl font-bold">తాజా ప్రభుత్వ టెండర్లు</h2><p>మన గ్రామం, పంచాయతీ, మండలం</p></header>
 <p className="rounded-lg bg-amber-50 p-3">ఇవి ఇప్పటివరకు సేకరించిన పాత టెండర్ వివరాలు. తాజా టెండర్ల పూర్తి జాబితా కాదు. అధికారిక నిర్ధారణ పెండింగ్‌లో ఉంది. ఈ జాబితా స్వయంచాలకంగా నవీకరించబడదు.</p>
 <div className="flex flex-wrap gap-2">{scopes.map(s=><button type="button" key={s.id} aria-pressed={scope===s.id} onClick={()=>setScope(s.id)} className={`rounded-lg border border-[#1E3A5F] px-4 py-3 font-bold ${scope===s.id?'bg-[#14213D] text-white':'bg-white text-[#101C32]'}`}>{s.label}</button>)}</div>
 <label className="block font-bold">టెండర్ వెతకండి<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="పని పేరు / టెండర్ నంబర్" className="mt-2 w-full rounded-lg border bg-white p-3"/></label>
 <p>{rows.length} సేకరించిన వివరాలు</p>
 {rows.length===0&&<p>సరిపోలే వివరాలు లేవు. కొత్త టెండర్లు లేవని అర్థం కాదు.</p>}
 {rows.map(t=><article key={t.id} className="space-y-3 rounded-xl border border-[#E8D9AE] bg-white p-4"><h3 className="text-xl font-bold text-[#101C32]">{t.title}</h3><p>{t.place} · చినగంజాం పంచాయతీ</p><p>రిఫరెన్స్: {t.id}</p><p>దరఖాస్తు చివరి తేదీ: {t.date.split('-').reverse().join('-')} (గడువు ముగిసింది)</p><div className="grid gap-3 sm:grid-cols-2"><div>అంచనా వ్యయం<strong className="block text-2xl">{money(t.estimate)}</strong></div><div>ప్రకటించిన టెండర్ విలువ<strong className="block text-2xl">{money(t.value)}</strong></div></div><p>కాంట్రాక్ట్, చెల్లింపులు, పని పూర్తి: నిర్ధారణ కాలేదు.</p><a href={t.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#14213D] underline">ప్రైవేట్ టెండర్ మూలం చూడండి</a></article>)}
 <p>రెండు టెండర్లు ఒకే పనికి సంబంధించినవి కావచ్చు. వీటి మొత్తాలను కలపరాదు. టెండర్ విలువ వాస్తవ ఖర్చు కాదు.</p>
 <div className="flex flex-wrap gap-3"><a className="rounded-lg bg-[#14213D] px-4 py-3 font-bold text-white" href="https://tender.apeprocurement.gov.in/" target="_blank" rel="noopener noreferrer">AP eProcurement</a><a className="rounded-lg border border-[#1E3A5F] bg-white px-4 py-3 font-bold text-[#101C32]" href="https://bapatla.ap.gov.in/notice_category/tenders/" target="_blank" rel="noopener noreferrer">బాపట్ల జిల్లా టెండర్లు</a></div>
 </section>;
}
