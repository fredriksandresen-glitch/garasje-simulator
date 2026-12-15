import React, {useState} from "react";
import {assessTI} from "./transportIndex.js";
import "./transportIndex.css";

function Result({value}) {
  return <output className={value > 50 ? "ti-over" : ""}>{value === null ? "Ikke vurdert" :
    value.toLocaleString("nb-NO") + (value > 50 ? " · over 50" : value === 50 ? " · på grensen" : " · under 50")}</output>;
}

export default function TransportIndex() {
  const [rows,setRows] = useState([""]);
  const [other,setOther] = useState("");
  const {sums,vehicle} = assessTI(rows,other);
  return <section className="ti-study" aria-label="Transportindeks">
    <h3>Transportindeks (TI) · ett kjøretøy</h3>
    <p>Separat regneeksempel for ordinær veitransport uten eksklusiv bruk. Summen av TI har normalt en grense på 50 både per container og per kjøretøy. Gjelder ikke LSA-I.</p>
    <p>Bruk dokumentert TI for hvert kolli i containeren. Skill verdiene med semikolon og bruk maks én desimal. Ikke legg inn kontaktdoserate i mSv/h. Tomme eller ugyldige felt gir «Ikke vurdert».</p>
    {rows.map((raw,i)=><div className="ti-line" key={i}>
      <label>Container {i+1} · TI per kolli<input type="text" placeholder="F.eks. 1,2; 0,4" value={raw} onChange={e=>setRows(rows.map((v,j)=>j===i?e.target.value:v))}/></label>
      <div>Sum TI container {i+1}<br/><Result value={sums[i]}/></div>
      {rows.length>1 && <button type="button" aria-label={'Fjern container '+(i+1)} onClick={()=>setRows(rows.filter((_,j)=>j!==i))}>Fjern</button>}
    </div>)}
    <button type="button" onClick={()=>setRows([...rows,""])}>+ Legg til container</button>
    <div className="ti-line"><label>TI for øvrig last på bilen<input type="text" placeholder="Skriv 0 hvis ingen" value={other} onChange={e=>setOther(e.target.value)}/></label>
      <div>Sum TI kjøretøy<br/><Result value={vehicle}/></div>
    </div>
    <p>Ta med hvert kolli én gang. Summene endrer ikke lagerplanen. Doserater på og rundt lasten og øvrige transportkrav må vurderes separat. Dette er ingen transportgodkjenning.</p>
    <a href="https://www.dsb.no/siteassets/rapporter-og-publikasjoner/veileder/adrrid-2025.pdf#page=1595" target="_blank" rel="noreferrer">ADR 2025 · 5.1.5.3 og CV33, tabell D</a>
  </section>;
}
