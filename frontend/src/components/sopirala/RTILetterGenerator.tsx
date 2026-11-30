import { useState } from 'react';

const topics = [
 'చినగంజాం గ్రామ పంచాయతీకి మంజూరైన, విడుదలైన, ఖాతాకు జమ అయిన నిధుల వివరాలు.',
 'సోపిరాల గ్రామానికి ప్రత్యేకంగా కేటాయించిన, విడుదల చేసిన నిధుల వివరాలు.',
 'సోపిరాలలో చేపట్టిన పనుల పేరు, మంజూరు మొత్తం, చెల్లింపులు, ప్రస్తుత స్థితి.',
 'రోడ్లు, కాలువలు, తాగునీరు, వీధి దీపాలు, పారిశుధ్యం కోసం చేసిన ఖర్చుల వివరాలు.',
 'పంచాయతీ ఆదాయ వ్యయ లెక్కలు, వార్షిక ఆడిట్ నివేదికలు.',
 'పనుల అనుమతులు, అంచనాలు, వర్క్ ఆర్డర్లు, కొలతల పుస్తకాలు, బిల్లుల ప్రతులు.',
 'గ్రామ సభ తీర్మానాలు, గ్రామ అభివృద్ధి ప్రణాళికలు.',
 'ప్రభుత్వ పథకాల వారీగా లబ్ధిదారుల సంఖ్య, పంపిణీ చేసిన మొత్తం.',
 'సోపిరాల గ్రామ పంచాయతీ పరిధి, వార్డుల అధికారిక వివరాలు.',
];
export default function RTILetterGenerator() {
 const [name,setName]=useState('');
 const [address,setAddress]=useState('');
 const [from,setFrom]=useState('2021-04-01');
 const [to,setTo]=useState(new Date().toISOString().slice(0,10));
 const [chosen,setChosen]=useState<number[]>([0,1,2]);
 const [status,setStatus]=useState('');
 const valid=Boolean(name.trim() && address.trim() && from && to && from<=to && chosen.length);
 const letter=`గౌరవనీయులైన రాష్ట్ర ప్రజా సమాచార అధికారి గారికి,\nసంబంధిత గ్రామ పంచాయతీ కార్యాలయం,\nచినగంజాం మండలం,\nబాపట్ల జిల్లా, ఆంధ్రప్రదేశ్.\n\nవిషయం: సమాచార హక్కు చట్టం, 2005 సెక్షన్ 6(1) ప్రకారం గ్రామ నిధుల సమాచారం కోరుతూ.\n\nమహోదయులకు,\n${from} నుండి ${to} వరకు క్రింది అధికారిక రికార్డుల ధ్రువీకరించిన ప్రతులను అందించగలరు.\n\n${topics.filter((_,i)=>chosen.includes(i)).map((t,i)=>`${i+1}. ${t}`).join('\n\n')}\n\nరికార్డులలో అందుబాటులో ఉన్న మేరకు నెలల వారీగా, ఆర్థిక సంవత్సరాల వారీగా సమాచారం అందించగలరు. సోపిరాలకు ప్రత్యేక లెక్కలు లేకపోతే పనుల వారీ రికార్డులు అందించగలరు. సమాచారం ఇతర ప్రజా సంస్థ వద్ద ఉంటే వర్తించే మేరకు సెక్షన్ 6(3) ప్రకారం బదిలీ చేయగలరు.\n\nపేరు: ${name}\nచిరునామా: ${address}\nతేదీ: __________\nసంతకం: __________`;
 const field='mt-2 w-full rounded-xl border border-[#C9A227] bg-white p-3 text-lg text-slate-900';
 const btn='rounded-xl bg-[#14213D] px-5 py-3 text-lg font-bold text-white disabled:opacity-40';
 function download(){const url=URL.createObjectURL(new Blob(['\uFEFF',letter],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Sopirala-RTI.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function print(){const w=window.open('','_blank');if(!w){setStatus('ముద్రణ కోసం కొత్త కిటికీ తెరవడానికి అనుమతి ఇవ్వండి.');return;}w.document.title='సమాచార హక్కు దరఖాస్తు';const p=w.document.createElement('pre');p.lang='te';p.style.cssText='white-space:pre-wrap;font:18px/1.8 sans-serif;margin:24px;overflow-wrap:anywhere';p.textContent=letter;w.document.body.appendChild(p);w.focus();w.print();}
 return <section className="mt-5 space-y-5 border-t border-[#E8D9AE] pt-5 text-lg leading-8" lang="te">
 <h3 className="text-2xl font-bold text-[#101C32]">మీ దరఖాస్తును మీరే తయారు చేసుకోండి</h3>
 <p>మీకు కావాల్సిన లెక్కలను ఎంచుకోండి. పేరు, చిరునామా రాయండి. దరఖాస్తును ముద్రించి సంబంధిత కార్యాలయంలో ఇవ్వండి.</p>
 <label className="block font-semibold">మీ పూర్తి పేరు<input className={field} value={name} onChange={e=>setName(e.target.value)}/></label>
 <label className="block font-semibold">మీ పూర్తి చిరునామా<textarea className={field} rows={3} value={address} onChange={e=>setAddress(e.target.value)}/></label>
 <div className="grid gap-3 sm:grid-cols-2"><label>ఏ తేదీ నుండి<input type="date" className={field} value={from} onChange={e=>setFrom(e.target.value)}/></label><label>ఏ తేదీ వరకు<input type="date" className={field} value={to} onChange={e=>setTo(e.target.value)}/></label></div>
 <fieldset className="space-y-3"><legend className="mb-3 text-xl font-bold">మీకు ఏ సమాచారం కావాలి?</legend>{topics.map((t,i)=><label key={t} className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E8D9AE] bg-[#FAF8F0] p-3"><input type="checkbox" className="mt-1 h-6 w-6 shrink-0 accent-green-800" checked={chosen.includes(i)} onChange={e=>setChosen(old=>e.target.checked?[...old,i]:old.filter(n=>n!==i))}/><span>{t}</span></label>)}</fieldset>
 <details className="rounded-xl border border-[#E8D9AE] p-4"><summary className="cursor-pointer font-bold">దరఖాస్తు ఎలా ఉందో చూడండి</summary><pre className="mt-3 whitespace-pre-wrap break-words font-sans text-lg leading-9">{letter}</pre></details>
 <div className="flex flex-wrap gap-3"><button type="button" className={btn} disabled={!valid} onClick={async()=>{try{await navigator.clipboard.writeText(letter);setStatus('దరఖాస్తు నకలు తీసుకున్నాము.');}catch{setStatus('నకలు తీసుకోలేకపోయాము. దరఖాస్తును ఫైలుగా తీసుకోండి.');}}}>నకలు తీసుకోండి</button><button type="button" className={btn} disabled={!valid} onClick={download}>ఫైలుగా తీసుకోండి</button><button type="button" className={btn} disabled={!valid} onClick={print}>ముద్రించండి</button></div>
 {!valid&&<p>పేరు, చిరునామా, సరైన తేదీలు, కనీసం ఒక సమాచారం ఎంచుకోండి.</p>}<p role="status">{status}</p>
 <div className="rounded-xl bg-amber-50 p-4"><strong>దరఖాస్తు ఇచ్చే ముందు:</strong><p>సంబంధిత సమాచార అధికారి, కార్యాలయం, వర్తించే రుసుము నిర్ధారించుకోండి. దరఖాస్తు ఇచ్చిన రసీదు భద్రపరచుకోండి. సాధారణంగా 30 రోజుల్లో సమాధానం ఇవ్వాలి. ఈ వెబ్‌పేజీ దరఖాస్తును ప్రభుత్వానికి పంపదు. మీ వివరాలు ఈ సదుపాయం ద్వారా సర్వర్‌కు పంపబడవు.</p></div>
 </section>;
}
