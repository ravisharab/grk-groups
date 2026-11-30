import { useState } from 'react';

type Props = { mode: 'funds' | 'expenses' };
const years = ['2026–27','2025–26','2024–25','2023–24','2022–23','2021–22'];
const months = ['ఏప్రిల్','మే','జూన్','జూలై','ఆగస్టు','సెప్టెంబర్','అక్టోబర్','నవంబర్','డిసెంబర్','జనవరి','ఫిబ్రవరి','మార్చి'];
const tenders = [
 {date:'09-04-2025', deadline:'23-04-2025', ref:'169/2024-25', estimate:4164000, value:3206000, title:'తాగునీటి సరఫరా అభివృద్ధి, ఇంటింటికీ కుళాయిలు',url:'https://www.tenderdetail.com/Indian-Tenders/TenderNotice/48626589/cf367a70949db71d3adb3b7aa941bf3d'},
 {date:'ఆగస్టు 2025', deadline:'18-08-2025', ref:'86438197 (listing reference)', estimate:3400000,value:2738000,title:'ఇంటింటికీ తాగునీటి కుళాయిల ఏర్పాటు',url:'https://www.andhrapradeshtenders.com/Inquiry.aspx?srno=88826596&svid=1'}
];
const money = (n:number) => '₹'+n.toLocaleString('en-IN');
export default function VillageFinance({mode}:Props) {
 const [year,setYear]=useState('2025–26');
 const [scope,setScope]=useState<'gp'|'village'>('village');
 const labels = mode==='funds' ? (scope==='gp'?['ప్రారంభ నిల్వ','వచ్చిన నిధులు','చేసిన ఖర్చులు','ముగింపు నిల్వ']:['కేటాయించిన నిధులు','విడుదలైన నిధులు','చేసిన ఖర్చులు']) : ['మంజూరైన మొత్తం','చెల్లించిన మొత్తం'];
 return <section lang="te" className="mt-5 space-y-5 rounded-xl bg-[#FAF8F0] p-4 text-lg leading-relaxed text-slate-800">
 <h3 className="text-2xl font-bold text-[#101C32]">{mode==='funds'?'గ్రామ నిధులు':'గ్రామ ఖర్చులు'}</h3>
 <div className="flex flex-wrap gap-3">{(['gp','village'] as const).map(s=><button key={s} type="button" aria-pressed={scope===s} onClick={()=>setScope(s)} className={`rounded-lg border border-[#1E3A5F] px-4 py-3 font-bold ${scope===s?'bg-[#14213D] text-white':'bg-white text-[#101C32]'}`}>{s==='gp'?'చినగంజాం పంచాయతీ':'మన సోపిరాల'}</button>)}</div>
 <label className="block font-bold">ఆర్థిక సంవత్సరం <select className="ml-2 rounded-lg border bg-white p-2" value={year} onChange={e=>setYear(e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select></label>
 <p className="rounded-lg border border-amber-300 bg-amber-50 p-3">అధికారిక ఖాతాల వివరాలు ఇంకా అందలేదు. తెలియని మొత్తాలను సున్నాగా చూపించము.</p>
 <div className="grid gap-3 sm:grid-cols-2">{labels.map(l=><div key={l} className="rounded-xl border border-[#E8D9AE] bg-white p-4"><h4 className="font-bold text-[#101C32]">{l}</h4><p className="text-3xl font-bold">₹ —</p><p>వివరాలు అందాల్సి ఉంది</p></div>)}</div>
 <h4 className="text-xl font-bold">నెలవారీ లెక్కలు</h4><div className="overflow-x-auto"><table className="w-full border-collapse bg-white text-left"><thead><tr className="bg-[#14213D] text-white"><th className="p-3">నెల</th><th className="p-3">{scope==='gp'?'వచ్చిన నిధులు':'విడుదలైన నిధులు'}</th><th className="p-3">ఖర్చులు</th></tr></thead><tbody>{months.map(m=><tr key={m} className="border-b border-[#F1EBDD]"><th scope="row" className="p-3">{m}</th><td className="p-3">—</td><td className="p-3">—</td></tr>)}</tbody></table></div>
 {mode==='expenses' && <><h4 className="text-xl font-bold">ఖర్చుల విభాగాలు</h4><div className="grid gap-2 sm:grid-cols-2">{['రోడ్లు','తాగునీరు','కాలువలు','వీధి దీపాలు','పారిశుధ్యం','విద్య','ఆరోగ్యం','ఉపాధి హామీ','ఇతర ఖర్చులు'].map(c=><div key={c} className="flex justify-between rounded border bg-white p-3"><span>{c}</span><span>₹ —</span></div>)}</div></>}
 <h4 className="text-xl font-bold text-[#101C32]">సోపిరాల అభివృద్ధి పనులు – టెండర్ సమాచారం</h4>
 {year==='2025–26'? <><p className="rounded bg-amber-50 p-3">ఇవి ప్రైవేట్ టెండర్ వెబ్‌సైట్లలో లభించిన వివరాలు. అధికారిక నిర్ధారణ అవసరం. రెండు టెండర్లు ఒకే పనికి సంబంధించినవి కావచ్చు. మొత్తాలను కలపరాదు; ఇవి వాస్తవ ఖర్చులు కావు.</p>{tenders.map(t=><article key={t.ref} className="space-y-2 rounded-xl border bg-white p-4"><h5 className="text-xl font-bold">{t.title}</h5><p>ప్రచురణ: {t.date} | చివరి తేదీ: {t.deadline}</p><p className="break-words">రిఫరెన్స్: {t.ref}</p><div className="grid gap-2 sm:grid-cols-2"><div>అంచనా వ్యయం <strong className="block text-2xl">{money(t.estimate)}</strong></div><div>ప్రకటించిన టెండర్ విలువ <strong className="block text-2xl">{money(t.value)}</strong></div></div><p>విడుదల, చెల్లింపులు, పని పూర్తి వివరాలు: తెలియదు</p><a className="inline-block font-bold text-[#14213D] underline" href={t.url} target="_blank" rel="noopener noreferrer">టెండర్ మూలం చూడండి</a></article>)}</>:<p>ఈ సంవత్సరానికి టెండర్ వివరాలు ఇంకా సేకరించలేదు.</p>}
 <div className="flex flex-wrap gap-3">{[{name:'eGramSwaraj',url:'https://egramswaraj.gov.in/'},{name:'AuditOnline',url:'https://auditonline.gov.in/'},{name:'AP eProcurement',url:'https://tender.apeprocurement.gov.in/'}].map(s=><a key={s.name} className="rounded-lg bg-[#14213D] px-4 py-3 font-bold text-white" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</div>
 <p className="text-base">ఇది ప్రభుత్వ అధికారిక వెబ్‌సైట్ కాదు. టెండర్ మూలాలు పరిశీలించిన తేదీ: 30-11-2026. ఖాతాల నిర్ధారణ పెండింగ్‌లో ఉంది.</p>
 </section>;
}
