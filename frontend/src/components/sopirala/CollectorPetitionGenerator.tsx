import { useState } from 'react';

const topics = ['రోడ్ల మరమ్మతులు','కాలువల సమస్యలు','తాగునీటి సమస్య','వీధి దీపాలు','గ్రామ పారిశుధ్యం','గ్రామ గ్రంథాలయం ఏర్పాటు','ఉచిత విద్యా కేంద్రం','గ్రామ వ్యాయామశాల','వైద్య శిబిరాలు','ఉప్పు రైతుల సమస్యలు','ఇతర సమస్య'];
const field = 'w-full rounded-lg border border-[#C9A227] bg-white p-3 text-lg leading-8 text-slate-900';
const action = 'rounded-lg bg-[#14213D] px-4 py-3 text-lg font-bold text-white disabled:opacity-50';
export default function CollectorPetitionGenerator() {
 const [name,setName]=useState('');
 const [address,setAddress]=useState('');
 const [topic,setTopic]=useState(topics[0]);
 const [place,setPlace]=useState('సోపిరాల');
 const [problem,setProblem]=useState('');
 const [request,setRequest]=useState('');
 const [phone,setPhone]=useState('');
 const [letter,setLetter]=useState('');
 const [status,setStatus]=useState('');
 function generate(){
  setStatus('');
  setLetter(`గౌరవనీయులైన జిల్లా కలెక్టర్ గారికి,\nబాపట్ల జిల్లా,\nఆంధ్రప్రదేశ్.\n\nవిషయం: ${topic} – పరిష్కారం కోరుతూ వినతిపత్రం.\n\nమహోదయా,\n\nనేను ${name.trim()}, సోపిరాల గ్రామానికి సంబంధించిన క్రింది విషయాన్ని మీ దృష్టికి తీసుకువస్తున్నాను.\n\nసమస్య ఉన్న ప్రదేశం: ${place.trim()}\n\nసమస్య వివరాలు:\n${problem.trim()}\n\nకోరుతున్న పరిష్కారం:\n${request.trim()}\n\nదయచేసి ఈ విషయాన్ని పరిశీలించి, సంబంధిత అధికారుల ద్వారా తగిన చర్యలు తీసుకోవాలని కోరుతున్నాను.\n\nధన్యవాదాలతో,\nపేరు: ${name.trim()}\nచిరునామా: ${address.trim()}${phone.trim()?'\nఫోన్: '+phone.trim():''}\nతేదీ: ${new Date().toLocaleDateString('en-IN')}\nసంతకం: __________________`);
 }
 function download(){const url=URL.createObjectURL(new Blob(['\uFEFF',letter],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='sopirala-collector-petition.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function print(){const frame=document.createElement('iframe');frame.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none';frame.title='వినతిపత్రం ముద్రణ';document.body.appendChild(frame);const doc=frame.contentDocument;const win=frame.contentWindow;if(!doc||!win){frame.remove();setStatus('ముద్రణ అందుబాటులో లేదు. దరఖాస్తును డౌన్‌లోడ్ చేసుకోండి.');return;}doc.open();doc.write('<!doctype html><html lang="te"><head><meta charset="utf-8"><title>వినతిపత్రం</title><style>@page{margin:20mm}body{font-family:"Noto Sans Telugu",sans-serif;font-size:16pt;line-height:1.8}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}</style></head><body><pre></pre></body></html>');doc.close();doc.querySelector('pre')!.textContent=letter;win.addEventListener('afterprint',()=>frame.remove(),{once:true});win.focus();win.print();}
 return <section className="mt-6 space-y-4 rounded-2xl border border-[#DCC88C] bg-[#FAF8F0] p-4 text-lg leading-8">
 <h3 className="text-2xl font-bold text-[#101C32]">కలెక్టర్‌కు వినతిపత్రం తయారీ</h3>
 <p>మీ సమస్యను వివరించి వినతిపత్రం తయారు చేసుకోండి.</p>
 <div className="space-y-3 rounded-xl border border-[#DCC88C] bg-white p-4">
 <h4 className="text-2xl font-bold text-[#101C32]">ఆన్‌లైన్‌లో ఫిర్యాదు చేయండి</h4>
 <p>కింద వినతిపత్రం తయారు చేసి నకలు చేసుకోండి. తరువాత ప్రభుత్వ మీ కోసం వెబ్‌సైట్‌లో ఫిర్యాదు నమోదు చేయండి.</p>
 <a href="https://meekosam.ap.gov.in/" target="_blank" rel="noopener noreferrer" className="block rounded-lg bg-[#14213D] p-4 text-center text-xl font-bold text-white">ప్రభుత్వ వెబ్‌సైట్‌లో ఫిర్యాదు చేయండి ↗</a>
 <a href="https://meekosam.ap.gov.in/" target="_blank" rel="noopener noreferrer" className="block rounded-lg border-2 border-[#14213D] p-4 text-center text-xl font-bold text-[#101C32]">నా ఫిర్యాదు స్థితి తెలుసుకోండి ↗</a>
 <p>ప్రభుత్వ వెబ్‌సైట్‌లో ఫిర్యాదు స్థితి ఎంపికను తెరిచి, మీ ఫిర్యాదు సంఖ్యను నమోదు చేయండి.</p>
 <p>ఫిర్యాదు స్థితి గురించి సహాయం: <a className="font-bold underline" href="tel:1100">1100</a></p>
 <p>ఆధార్, ఓటీపీ వంటి వివరాలను ఈ వెబ్‌సైట్‌లో నమోదు చేయవద్దు. అవసరమైతే ప్రభుత్వ వెబ్‌సైట్‌లో మాత్రమే నమోదు చేయండి.</p>
 </div>
 <form className="space-y-4" onSubmit={e=>{e.preventDefault();generate();}}>
 <label className="block font-semibold">మీ పూర్తి పేరు<input className={field} required value={name} onChange={e=>setName(e.target.value)}/></label>
 <label className="block font-semibold">మీ చిరునామా<textarea className={field} required rows={2} value={address} onChange={e=>setAddress(e.target.value)}/></label>
 <label className="block font-semibold">ఫోన్ నంబరు (ఐచ్ఛికం)<input className={field} type="tel" value={phone} onChange={e=>setPhone(e.target.value)}/></label>
 <label className="block font-semibold">సమస్య రకం<select className={field} value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
 <label className="block font-semibold">సమస్య ఉన్న ప్రదేశం<input className={field} required value={place} onChange={e=>setPlace(e.target.value)}/></label>
 <label className="block font-semibold">సమస్య వివరాలు<textarea className={field} required rows={4} value={problem} onChange={e=>setProblem(e.target.value)} placeholder="సమస్య ఎప్పటి నుంచి ఉంది? ఎవరికి ఇబ్బంది కలుగుతోంది?"/></label>
 <label className="block font-semibold">మీరు కోరుతున్న పరిష్కారం<textarea className={field} required rows={3} value={request} onChange={e=>setRequest(e.target.value)}/></label>
 <button className={action} type="submit" disabled={![name,address,place,problem,request].every(v=>v.trim())}>వినతిపత్రం తయారు చేయండి</button>
 </form>
 {letter&&<div className="space-y-4"><h4 className="text-xl font-bold">మీ వినతిపత్రం</h4><pre className="whitespace-pre-wrap break-words rounded-lg border border-[#E8D9AE] bg-white p-4 text-xl leading-[1.9]" style={{fontFamily:'inherit'}}>{letter}</pre><p>వివరాలు మార్చినట్లయితే మళ్లీ వినతిపత్రం తయారు చేయండి.</p><div className="flex flex-wrap gap-2"><button type="button" className={action} onClick={async()=>{try{await navigator.clipboard.writeText(letter);setStatus('వినతిపత్రం నకలు చేయబడింది.');}catch{setStatus('నకలు చేయడం సాధ్యపడలేదు. డౌన్‌లోడ్ చేసుకోండి.');}}}>నకలు చేయండి</button><button type="button" className={action} onClick={download}>డౌన్‌లోడ్ చేయండి</button><button type="button" className={action} onClick={print}>ముద్రించండి</button></div><p role="status">{status}</p><a href="https://meekosam.ap.gov.in/" target="_blank" rel="noopener noreferrer" className="block rounded-lg bg-[#14213D] p-4 text-center text-xl font-bold text-white">వినతిపత్రం నకలు చేసుకున్న తరువాత ప్రభుత్వ వెబ్‌సైట్ తెరవండి ↗</a><p>ఫిర్యాదు నమోదు పూర్తయిన తరువాత ప్రభుత్వం ఇచ్చే ఫిర్యాదు సంఖ్యను భద్రపరచుకోండి.</p></div>}
 <div className="rounded-lg bg-white p-3"><h4 className="font-bold">తరువాత ఏం చేయాలి?</h4><p>వినతిపత్రాన్ని పరిశీలించి, ముద్రించి సంతకం చేయండి. అవసరమైన ఆధారాలను జత చేసి సంబంధిత కార్యాలయంలో సమర్పించండి. రసీదు తీసుకోండి.</p><p className="mt-2">ఇది నమూనా వినతిపత్రం మాత్రమే. ప్రభుత్వానికి స్వయంగా పంపబడదు. ఈ సదుపాయం మీ వివరాలను డేటాబేస్‌లో నిల్వ చేయదు.</p></div>
 </section>;
}
