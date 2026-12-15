import React from "react";

import "./doorStudy.css";

const mm=n=>n.toLocaleString("nb-NO",{maximumFractionDigits:2})+" mm";
const remainder=n=>n<0?"Mangler "+mm(-n):mm(n)+" igjen";

export default function DoorStudy({values,set,result}){
  const update=(k,v)=>set(old=>({...old,[k]:v}));
  const d=result.door;
  const {pallet,wide,lift,side,above}=values;
  const field=(key,label)=><label>{label}<input type="number" min="0" max="1000" step="1" value={values[key]} onChange={e=>update(key,e.target.value)}/></label>;
  return <section className="door-study" aria-label="Pall og truck">
    <header><h3>Frontåpning · pall og truck</h3><strong data-warn={!d?.fits||d?.overhang||d.freeSide<2.5||d.freeTop<5} role="status">{!d?"Ufullstendige mål":!d.fits?"For liten klaring":d.freeTop<5||d.freeSide<2.5?"For trang ved minste dørmål":d.overhang?"Sjekk overheng":d.freeSide===0||d.freeTop===0?"På grensen":"Innenfor valgte mål"}</strong></header>
    <p>Én sentrert lastenhet sett forfra. Nominell åpning 2 338 × 1 042 mm. Algeco 10HH GA, snitt A–A og C–C. Alle inndata er i mm.</p>
    <p><b>Innvendig: {result.count*(result.pair?2:1)} {result.pair?"tønner":"kolli"} · Rett gjennom fronten: {d?result.frontCount*(result.pair?2:1):"ukjent"} · Ovenfra: {result.topAccess.compatible?result.count*(result.pair?2:1):0}</b></p>
    <div className="door-options">
      <label><input type="checkbox" checked={pallet} onChange={e=>update("pallet",e.target.checked)}/> Europall · 144 mm høy</label>
      {pallet&&<label><input type="checkbox" checked={wide} onChange={e=>update("wide",e.target.checked)}/> Langside mot døren</label>}
      {pallet&&result.canPair&&<><label><input type="radio" name="drumsPerPallet" checked={!values.pair} onChange={()=>update("pair",false)}/> Én tønne per pall</label><label><input type="radio" name="drumsPerPallet" checked={!!values.pair} onChange={()=>update("pair",true)}/> To tønner per pall</label></>}
      <button type="button" onClick={()=>set({pallet:false,wide:false,lift:0,side:0,above:0})}>Nullstill</button>
    </div>
    {result.pair&&<div role="alert" style={{color:"#a00012",background:"#fff1f1",padding:"12px",fontWeight:700}}>{mm(result.overhangMM)} overheng i hver ende av pallen · {mm(2*result.overhangMM)} totalt. Fast avstand mellom tønnene på pallen er 60 mm. Låsene vender mot langsiden. Understøttelse, bæreevne og lastsikring må vurderes.</div>}
    <div className="door-fields">{field("lift","Løft over terskel")}{field("side","Margin per side")}{field("above","Margin over last")}</div>
    {d?<><div className="door-summary">
      <svg viewBox={[-1560,Math.min(-400,940-d.totalH),3120,1350-Math.min(-400,940-d.totalH)].join(" ")} role="img" aria-label="Frontsnitt med last, eventuell pall og valgte marginer">
        <rect x="-1169" y="0" width="2338" height="1042" stroke="#bed2df" strokeWidth="25" fill="#112e3b"/>
        <rect x={-1169+Number(side)} y={Number(above)} width={2338-2*side} height={1042-above} stroke="#ffd179" strokeWidth="10" strokeDasharray="34 20" fill="none"/>
        <rect x={-d.cargo/2} y={1042-d.totalH} width={d.cargo} height={d.ch} fill={d.fits?"#5fd7c1":"#ff917f"} opacity=".85"/>
        {pallet&&<rect x={-d.pw/2} y={1042-d.ph-lift} width={d.pw} height={144} fill="#e8b76c"/>}
        <text x="0" y="1260" textAnchor="middle" fontSize="122" fill="white">{mm(d.totalW)} × {mm(d.totalH)}</text>
      </svg>
      <div><b>Klaring per side</b><span>{mm(d.gap)} før margin</span><strong data-warn={d.freeSide<0}>{remainder(d.freeSide)}</strong>
      <b>Klaring over last</b><span>{mm(d.height)} − {mm(d.ch)}{pallet?" − 144 mm":""} − {mm(+lift)} = {mm(d.head)}</span><strong data-warn={d.freeTop<0}>{remainder(d.freeTop)}</strong></div>
    </div>
    {d.overhang&&!result.pair&&<p data-warn="true">Lasten stikker utenfor pallen. Understøttelse og bæreevne er ikke vurdert.</p>}
    <p data-warn={d.freeSide<2.5||d.freeTop<5}><b>{d.freeTop<5||d.freeSide<2.5?"Underskudd · ":d.freeTop===5||d.freeSide===2.5?"Ingen reserve · ":""}Minste dørmål på tegningen · 2 333 × 1 037 mm</b><br/>Etter valgte marginer · per side {remainder(d.freeSide-2.5)} · over last {remainder(d.freeTop-5)}. Antall og animasjon bruker nominell åpning.</p>
    <p>Gul stipling viser valgt margin. Null betyr ingen reserve. Avklar løft og marginer med truckleverandøren. Mast, gafler, tilt, vekt og toleranser er ikke kontrollert.</p></>:<p>Fyll inn alle tre verdier fra 0 til 1 000 mm.</p>}
    <p>{result.pair?"To tønner per pall.":"Én pall per kolli når pall er valgt."} Fronten viser rette baner uten sideforskyvning. PDF og lagerplan gjelder uten pall og truckmarginer. <a href="https://www.epal-pallets.org/eu-en/load-carriers/epal-euro-pallet" target="_blank" rel="noreferrer">EPAL 1 · 1 200 × 800 × 144 mm</a></p>
  </section>
}
