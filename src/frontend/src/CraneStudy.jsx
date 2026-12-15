import React,{useState,lazy,Suspense} from 'react'
import {initial,study} from './craneMath.mjs'
import './crane.css'
const Scene=lazy(()=>import('./CraneScene.jsx'))
const m=n=>n.toLocaleString('nb-NO',{minimumFractionDigits:2,maximumFractionDigits:3})+' m'
function Section({p,r,c,room}){
 const scale= Math.min(440/Math.max(r.need,p.roof),29),Y=h=>472-h*scale
 const x=302+p.offset*scale
 const block=(cx,y,w,h,fill)=><rect x={cx-w*scale/2} y={Y(y+h)} width={w*scale} height={h*scale} rx="1.4" fill={fill} stroke="#254559" strokeWidth=".9"/>
 return <svg viewBox="0 0 604 510" aria-label="Tverrsnitt med høydekjede" role="img">
 {Array.from({length:Math.floor(Math.max(p.roof,r.need))+1},(_,i)=>i).filter(i=>i%2===0).map(i=><g key={i}><path stroke="#c9d6db" d={`M52 ${Y(i)}h500`}/><text x="43" y={Y(i)+4} textAnchor="end">{i} m</text></g>)}
 {[-1,1].map(i=><path key={i} stroke="#788e97" strokeWidth="3" d={`M${302+i*room*scale/2} 472 V${Y(p.roof)}`}/>)}
 <path stroke="#355464" strokeWidth="3" d={`M${302-room*scale/2} ${Y(p.roof)}h${room*scale}`}/>
 <text x="65" y={Y(p.roof)-10}>Fri høyde {m(p.roof)}</text>
 {block(302,r.under,room,p.bridge,'#edb34e')}
 {block(x,r.under-p.head,1.05,p.head,'#486074')}
 {[-1,1].map(i=><line key={i} stroke="#364e5f" x1={x+i*.5*scale} x2={x+i*p.width/2*scale} y1={Y(r.under)} y2={Y(r.yoke)}/>)}
 {Array.from({length:p.levels-(p.over?0:1)},(_,i)=><g key={i}>{block(302,i*c.height,c.width,c.height,'#b7cbd5')}<text x="302" y={Y((i+.5)*c.height)+4} textAnchor="middle">N{i+1}</text></g>)}
 {block(x,r.base,c.width,c.height,'#4585a9')}
 {block(x,r.deck,p.width,p.beam,'#299c83')}
 <path stroke={r.free<0?'#c03727':'#147961'} strokeDasharray="5 4" strokeWidth="2" d={`M50 ${Y(r.need)}h505`}/>
 <text x="302" y="498" textAnchor="middle">Stiplet linje · nødvendig høyde {m(r.need)}</text>
 </svg>
}
export default function CraneStudy({c,room}){
 const [p,set]=useState(initial),[three,view]=useState(true)
 const r=study(p,c,room),props={p,c,r,room}
 const field=(key,name,min,max,step=.05)=><label><span>{name}<b>{key==='levels'?p[key]:m(p[key])}</b></span><input type="range" min={min} max={max} step={step} value={p[key]} onChange={e=>set({...p,[key]:+e.target.value})}/></label>
 const buttons=(v,change,a,b)=><div className="cr-pick">{[a,b].map((t,i)=><button type="button" key={t} aria-pressed={v===(i===0)} onClick={()=>change(i===0)}>{t}</button>)}</div>
 return <section className="crane">
 <header><div><small>LAGER 1 OG 2 · 10' HH HARD TOP BK2</small><h2>Kran og løfteåk</h2></div><button onClick={()=>set(initial)}>Tilbakestill eksempel</button></header>
 <div className="cr-body"><aside>
 {buttons(p.over,over=>set({...p,over}),'Over stabel','Løft øverste')}
 <p>{p.over?'Én ekstra container føres over hele stabelen.':'Øverste container løftes fra valgt antall nivåer.'}</p>
 {field('levels','Nivåer i stabel',1,9,1)}{field('roof','Fri høyde til laveste hinder',4,20)}
 {field('gap','Løfteklaring under last',0,2)}
 <h3>Traverskran</h3>
 {field('bridge','Byggehøyde inkl. løpekatt',.3,2.5)}
 {field('head','Min. høyde under bro til åk',.1,3)}
 {field('top','Klaring over kran',0,1.5)}
 {field('offset','Sideforskyvning fra midten',-7,7,.1)}
 {field('side','Ønsket veggklaring',0,2)}
 <h3>Løfteåk</h3>
 {field('length','Lengde',1,5,.001)}{field('width','Bredde',1,4,.001)}{field('beam','Høyde',.1,1.5)}
 </aside><main>
 <div className="cr-summary">{[['Nødvendig høyde',m(r.need)], [r.free< -1e-8?'Mangler i høyden':'Høydereserve',m(Math.abs(r.free)),r.free],['Til nærmeste vegg',m(r.reach),r.reach-p.side]].map(([t,n,v])=><div key={t} className={v< -1e-8?'cr-red':''}>{t}<strong>{n}</strong></div>)}</div>
 <header><b>Utsnitt · spenn {m(room)}</b>{buttons(three,view,'3D','Tverrsnitt')}</header>
 <div className="cr-picture">{three?<Suspense fallback={<p>Laster kran …</p>}><Scene {...props}/></Suspense>:<Section {...props}/>}</div>
 <p>{three?'Dra for å rotere · rull for å zoome. ':''}Blå container · grønt åk · gul kranbro</p>
 {r.reach<p.side&&<b role="alert">Mangler {m(p.side-r.reach)} for valgt veggklaring.</b>}
 <h3>Høyde fra gulv til laveste hinder</h3>
 {Object.entries({'Stabel under løftet':r.below,'Løfteklaring':p.gap,'Container i løft':c.height,'Løfteåk':p.beam,'Minste avstand fra åk til bro':p.head,'Kran med løpekatt':p.bridge,'Klaring over kran':p.top}).map(([t,n])=><div className="cr-row" key={t}>{t}<b>{m(n)}</b></div>)}
 <p>Høyden gir rom for opptil {r.max} nivåer i dette løftescenarioet. Beregningen gjelder passasje over stabelen, også ved sideforskyvning.</p>
 </main></div>
 <footer><b>Skisse med eksempelmål · ingen løftegodkjenning</b><p>Romvidde fra ARK-modellen. Container fra Algeco 10HH GA. IFE Rev. 07, s. 16 og 22, omtaler kran og løfteåk. Kranmål, innfesting og klaringer må bekreftes av leverandør. Åkets yttermål endrer figuren. Treff på hjørnebeslag, bæreevne, pendling, løftebane og lokale hindringer er ikke kontrollert.</p></footer>
 </section>
}
