import React from "react";
import {calculateArk,kinds} from "./arkPlan.js";
import "./ark.css";
const baseline={counts:[2070,16,134,15],levels:4,kokille:4,include3:true,blocked:[]};
function SymbolMark({i}){
  if(i===0)return Array.from({length:12},(_,a)=><circle key={a} cx={13+17*(a%4)} cy={14+17*Math.floor(a/4)} r="7" fill="white" stroke={kinds[i].color} strokeWidth="1.5"/>);
  if(i===3)return [0,1,2,3].map(a=><rect key={a} x={6+a%2*34} y={6+Math.floor(a/2)*27} width="30" height="23" fill="#fff4d5" stroke="#805212"/>);
  return <text x="38" y="37" textAnchor="middle" fill="white" fontSize="18" fontWeight="700">{i===1?"E":"N"}</text>;
}
export default function ArkPlan({useSaved}){
  const [v,set]=useSaved("arkPlanV1",baseline);
  const change=patch=>set(old=>({...old,...patch}));
  const {groups,cells,available,needed,eq}=calculateArk(v.counts,v.levels,v.kokille,v.include3,v.blocked);
  const toggle=id=>change({blocked:v.blocked.includes(id)?v.blocked.filter(x=>x!==id):[...v.blocked,id]});
  const diff=available-needed;
  return <section className="ark">
    <aside>
      <p className="eyebrow">Lagerbygg III · 10′ HH BK2</p>
      <h2>Fri lastkombinasjon</h2>
      <div className="ark-presets">{[["Rev07",baseline.counts],["3 000 tønner",[3000,0,0,0]],["Tøm",[0,0,0,0]]].map(([name,counts])=><button key={name} onClick={()=>set({...baseline,counts})}>{name}</button>)}</div>
      <p className="ark-note">Forhåndsvalg nullstiller også reserverte plasser og innstillinger.</p>
      {groups.map((g,i)=><label key={g.name}><span><b>{g.name}</b><small>{g.per} per container · {g.containers} containere · {g.needed} plasser</small></span>
        <input aria-label={g.name} type="number" min="0" max="99999" value={v.counts[i]} onFocus={e=>e.target.select()} onChange={e=>change({counts:v.counts.map((n,j)=>j===i?Math.max(0,Math.min(99999,Math.floor(Number(e.target.value)||0))):n)})}/></label>)}
      <label>Nivåer per stabel<select value={v.levels} onChange={e=>change({levels:+e.target.value})}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>
      <label>Kokiller per container<select value={v.kokille} onChange={e=>change({kokille:+e.target.value})}><option>3</option><option>4</option></select></label>
      <label>Ta med Lager 3<input type="checkbox" checked={v.include3} onChange={e=>change({include3:e.target.checked})}/></label>
      <p><b>{eq.toLocaleString("nb-NO")} av 3 000 tønneekvivalenter</b></p>
      <p className="ark-note">Én stålkasse tilsvarer seks tønner og én kokille to. Beregningen holder lastgruppene i separate stabler.</p>
      <p className="ark-note">Forenklet volumstudie. Vekter, tillatt samlagring, løftebane og adkomst er ikke kontrollert. Fire kokiller forutsetter verifisert nyttelast.</p>
    </aside>
    <article>
      <div className="ark-status"><h2>{needed} av {available} gulvplasser</h2><strong role="status" style={{color:diff<0?"#a42c20":"#186450"}}>{diff<0?"Mangler "+(-diff):diff+" ledige"}{diff<0?" plasser":""}</strong></div>
      <p>Trykk på en plass for å reservere eller frigjøre den. Tallene viser containere i stabelen.</p>
      <svg viewBox="115 38 1005 975" aria-label="Skjematisk ARK-plan med tre lagerrom">
        <rect x="161" y="66" width="917" height="912" fill="#d4dcd9" stroke="#364945" strokeWidth="3"/>
        {[[185,90,428,104],[185,200,428,128],[627,90,215,238],[854,90,200,238],[185,341,428,613],[627,341,427,613],[480,342,134,49],[627,342,130,49]].map(([x,y,width,height],i)=><rect key={i} x={x} y={y} width={width} height={height} fill={i<3||i>5?"#e7eae6":"#fff"} stroke="#66796f" strokeWidth={i>5?5:2}/>)}
        {[[400,150,"Kontrollrom og personalareal"],[400,272,"Transportinngang → Forrom 1"],[735,214,"Forrom 2"],[950,110,"Lager 3"],[546,373,"Personsluse 1"],[692,373,"Personsluse 2"],[397,946,"Lager 1"],[833,946,"Lager 2"],[619,1004,"36 200 mm"]].map(([x,y,t])=><text key={t} textAnchor="middle" x={x} y={y} fill="#263e39" fontSize="17" fontWeight="bold">{t}</text>)}
        <text transform="translate(1102 530) rotate(90)" textAnchor="middle" fontSize="17">36 000 mm</text>
        {cells.map(c=>{
          const g=groups[c.cargo], off=c.room===3&&!v.include3;
          const desc="Lager "+c.room+", plass "+c.id+", "+(off?"ute av bruk":c.disabled?"reservert":g?g.name+", "+c.used+" containere":"ledig");
          return <g key={c.id} transform={`translate(${c.x} ${c.y})`} role="button" tabIndex={off?-1:0} aria-label={desc} aria-disabled={off} aria-pressed={c.disabled} onClick={()=>!off&&toggle(c.id)} onKeyDown={e=>{if(!off&&["Enter"," "].includes(e.key)){e.preventDefault();toggle(c.id)}}}>
            <title>{desc}</title>
            <rect width="76" height="62" rx="2" fill={c.disabled?"#d1d6d4":g?.color||"#f3f6f4"} stroke={g?.color||"#84958e"} strokeWidth="2" strokeDasharray={g?"":"5 3"}/>
            {g?<><SymbolMark i={c.cargo}/><rect x="55" y="0" width="21" height="22" fill="#142b32"/><text x="65" y="17" fontSize="17" textAnchor="middle" fill="white">{c.used}</text></>:<text x="38" y="37" textAnchor="middle" fontSize="18">{c.disabled?"×":"+"}</text>}
          </g>
        })}
      </svg>
      <div className="ark-rooms">{[1,2,3].map(n=>{const r=cells.filter(c=>c.room===n&&!c.disabled);return <b key={n}>Lager {n} · {r.filter(c=>c.used).length}/{r.length}</b>})}</div>
      <p className="ark-note">E = eksisterende kasser · N = nye kasser · × = reservert · + = ledig. Symbolene viser lasttype. Ledige plasser kan omfordeles mellom gruppene.</p>
      <p className="ark-note">Skisse etter mottatt ARK-bilde. 30 + 30 + 6 tegnede plasser. Forrom, personsluser og stiplede felt er utelatt fra kapasiteten. Plasseringen er veiledende.</p>
    </article>
  </section>
}
