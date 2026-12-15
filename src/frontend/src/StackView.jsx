import {margins} from './stackMargins.mjs'
import {targetLevel} from './stackDrag.mjs'
import React,{useState} from 'react'
import './stackView.css'

export function slots(level,c,g){
  const p=level.capacity?.packing
  if(!p?.compatible)return []
  const n=Math.min(level.quantity,level.capacity.geometricCount)
  const {rows,cols,itemLength:w,itemWidth:d}=p,h=level.load.size.height
  return Array.from({length:n},(_,i)=>{
    const layer=Math.floor(i/(rows*cols)), row=Math.floor(i/cols)%rows,col=i%cols
    const x=(c.length-p.usedLength)/2+row*(w+g)
    const y=(c.width-p.usedWidth)/2+col*(d+g)
    const z=(c.bk2?.162:(c.height-c.usableHeight)/2)+layer*(h+g)
    return {x,y,z,w,d,h,layer,row,col}
  })
}

function Item({s,type,H}){
  const {x,y,z,w,h,d}=s
  const drum=type==='drum',concrete=type==='kokille'
  const tall=h
  return <g transform={`translate(${x} ${H-z-h})`} strokeWidth=".012" stroke="#243c4b">
    {drum?<>
      <rect width={w} height={h} rx=".035" fill="url(#drum-shade)"/>
      {[.018,h/3,2*h/3,h-.018].map(t=><rect key={t} y={t-.015} width={w} height=".03" rx=".01" fill="#ffc678"/>)}
      <rect x={w-.06} y=".012" width=".055" height=".045" fill="#ccd7d9"/>
    </>:concrete?<>
      <path fill="#bdc9cb" d={`M0 0H${w}V${h}H${w-.15}v-.1H.15v.1H0Z`}/>
    </>:<>
      <rect width={w} height={tall} fill="#75aacb" rx=".018"/>
      <rect x=".065" y=".065" width={w-.13} height={tall-.13} fill="#497a9c"/>
      {[.22,.5,.78].map(f=><rect key={f} x={f*w-.025} width=".05" height={tall} fill="#a8cde2"/>)}
    </>}
  </g>
}
export default function StackView({levels,container:c,spacing,roof,reserve,limit,specs={},onMove}){
  const [selection,select]=useState(0)
  const idx=Math.min(selection,levels.length-1),active=levels[idx]
  const all=levels.map(l=>slots(l,c,spacing))
  const current=all[idx]
  const H=c.height,L=c.length,W=c.width,total=levels.length*H
  const scale=Math.min(425/Math.max(total,roof),239/L),x=57+(239-L*scale)/2
  const Y=m=>460-m*scale
  const bad=(l,i)=>!l.ownPass||l.stackingPass===false||i>=limit
  const weights=levels.map(l=>margins(l,specs))
  const reasons=levels.map((l,i)=>{
    const a=[]
    if(weights[i].rest<0)a.push(weights[i].summary)
    if(l.blocked)a.push("Åpning for liten")
    if(l.quantity>(l.capacity?.geometricCount??0))a.push((l.quantity-(l.capacity?.geometricCount??0))+" uten plass")
    if(l.stackingPass===false)a.push("Last over +"+Math.abs(l.stackingMargin).toLocaleString("nb-NO")+" kg")
    if(i>=limit){
      const mm=Math.round(((i+1)*H-roof+reserve)*1000)
      if(mm>0)a.push(mm+" mm for høyt")
      if(specs.certifiedMax>0&&i+1>specs.certifiedMax)a.push("Maks "+specs.certifiedMax+" nivåer")
    }
    return a
  })
  const pick=select
  const [drag,setDrag]=useState(null)
  const id=React.useId().replace(/:/g,'')
  const localY=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.ownerSVGElement.getScreenCTM().inverse()).y
  function start(e,i){
    if(e.button!==0||!e.isPrimary)return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    pick(i)
    setDrag({from:i,to:i,start:localY(e),pointer:e.pointerId,dy:0})
  }
  function track(e,finish){
    if(!drag||drag.pointer!==e.pointerId)return
    const dy=localY(e)-drag.start
    const to=targetLevel(drag.from,dy,H*scale,levels.length)
    if(!finish){setDrag({...drag,dy,to});return}
    if(to!==drag.from){
      onMove(drag.from,to-drag.from)
      pick(to)
    }
    setDrag(null)
  }
  return <div className="stack-blueprint">
    <div className="drag-tip" role="status">{drag?'Nivå '+(drag.from+1)+' → '+(drag.to+1)+' · Slipp for å plassere':'Dra en container opp eller ned for å flytte den med lasten.'}</div>
    <svg viewBox="0 0 480 502" role="group" aria-label="Stabel fra siden med takhøyde og nummererte nivåer">
      <defs><linearGradient id="drum-shade"><stop stopColor="#b76c26"/><stop offset=".32" stopColor="#ffd18b"/><stop offset="1" stopColor="#c47a22"/></linearGradient></defs>
      <rect x="55" width="407" y={Y(roof)} height={reserve*scale} fill="#ac6814" opacity=".15"/>
      {Array.from({length:Math.floor(roof)+1},(_,i)=>i).filter(i=>i%Math.ceil(32/scale)===0).map(i=><g key={i}>
        <path stroke="#d5dfd8" d={`M55 ${Y(i)}h407`}/><text x="44" textAnchor="end" y={Y(i)+5}>{i} m</text>
      </g>)}
      {levels.map((l,i)=><g key={i} onPointerDown={e=>start(e,i)} onPointerMove={e=>track(e,false)} onPointerUp={e=>track(e,true)}
        onPointerCancel={()=>setDrag(null)} onLostPointerCapture={()=>setDrag(null)}
        style={{cursor:drag?'grabbing':'grab',touchAction:'none',userSelect:'none',opacity:drag?.from===i ? 0.25 : 1}}>
        <g id={id+"box"+i} transform={`translate(${x} ${Y((i+1)*H)}) scale(${scale})`}>
          <rect width={L} height={H} fill={idx===i?'#99cbb9':'#c7d5d1'} stroke={bad(l,i)?'#b32d20':idx===i?'#116349':'#61776f'} strokeWidth=".044"/>
          <rect x={(L-c.usableLength)/2} y={H-c.usableHeight-(c.bk2?.162:(H-c.usableHeight)/2)} width={c.usableLength} height={c.usableHeight} fill="#ffffff"/>
          {all[i].filter(s=>s.col===0).map((s,j)=><Item key={j} s={s} type={l.load.packKey} H={H}/>)}
          {[0,L-.15].map(a=>[0,H-.1].map(b=><rect key={a+'_'+b} x={a} y={b} width=".15" height=".1" fill="#58746c"/>))}
        </g>
        <g transform={`translate(0 ${Y((i+.5)*H)})`}>
          {bad(l,i)&&<path d={`M321 0 H${x+L*scale+5} l8 -5 m-8 5 l8 5`} stroke="#ad281f" strokeWidth="2.6" fill="none"/>}
          <rect x="324" y="-16" width="154" height="32" rx="5" fill={bad(l,i)?"#ffe1dc":"#e5efea"}/>
          <text x="330" y="-2" style={{fontSize:12,fontWeight:700,fill:bad(l,i)?"#942018":"#234e40"}}>N{i+1} · {l.quantity} stk</text>
          <text x="330" y="11" style={{fontSize:12,fontWeight:700,fill:bad(l,i)?"#942018":"#234e40"}}>{reasons[i][0]||weights[i].summary}</text>
        </g>
      </g>)}
      <path d={`M55 ${Y(roof)}h407`} stroke="#ac6814" strokeWidth="2"/>
      <path d={`M55 ${Y(roof-reserve)}h407`} stroke="#ac6814" strokeDasharray="5 5"/>
      {drag&&<g pointerEvents="none">
        <rect x={x-3} y={Y((drag.to+1)*H)} width={L*scale+6} height={H*scale} fill="#24b998" fillOpacity=".22" stroke="#007557" strokeWidth="3" strokeDasharray="6 3"/>
        <use href={'#'+id+'box'+drag.from} transform={'translate(0 '+Math.min(drag.from*H*scale,Math.max((drag.from+1-levels.length)*H*scale,drag.dy))+')'} opacity=".87"/>
        <path d={'M'+(x-18)+' '+Y((drag.to+.5)*H)+'l12 0 -6 -6m6 6 -6 6'} stroke="#08775e" strokeWidth="3" fill="none"/>
      </g>}
      <text x="55" y="21">Tak {roof.toFixed(2)} m · reserve {reserve.toFixed(2)} m</text>
      <text x="55" y="486">{total>roof-reserve+1e-8?'Overskridelse':'Rest etter reserve'} · {Math.abs(roof-reserve-total).toFixed(2)} m</text>
    </svg>
    {levels.map((l,i)=>bad(l,i)&&<div className="level-warning" key={i}>
      <b>N{i+1} · {reasons[i].join(" · ")}</b>
      {weights[i].reduction&&<><span>{weights[i].details.join("  /  ")}</span><b>{weights[i].reduction}</b><span>{weights[i].perUnit}</span></>}
    </div>)}
    <div className="stack-focus">
      <strong>Nivå {idx+1}</strong><span>{weights[idx].perUnit}</span>{weights[idx].details.map(t=><span key={t}>{t}</span>)}
      <div>{levels.map((l,i)=><button type="button" key={i} aria-pressed={idx===i} aria-label={'Vis nivå '+(i+1)} onClick={()=>pick(i)}>{i+1}</button>)}</div>
      <b>{active.load?.label||'Tom container'} · {active.quantity} stk</b>
      {active.quantity>current.length&&<strong style={{color:'#a3261c'}}>{active.quantity-current.length} uten plass</strong>}
      <span>Fra toppen av nivå {idx+1} til taket etter reserve · {(roof-reserve-(idx+1)*H).toFixed(2)} m</span>
      {active.blocked&&<strong style={{color:"#a3261c"}}>Passer ikke gjennom åpningene</strong>}
      <span>Brutto {active.grossWeight.toLocaleString('nb-NO')} kg · over {active.loadAbove.toLocaleString('nb-NO')} kg</span>
    </div>
  </div>
}
