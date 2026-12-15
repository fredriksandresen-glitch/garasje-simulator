import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ExtrudeGeometry, Shape, TubeGeometry, CatmullRomCurve3, Vector3 } from "three";

// GA 10HH, dimensions in metres. Origin: centre of the interior floor.
// Rib pitch, fittings and paint are visual approximations, never collision inputs.
const steel="#326787", trim="#214761", zinc="#c6d2d9", black="#101c25";
const sides=[-1,1];
function Part({at,size,paint=steel,...props}){
  return <mesh position={at} {...props}><boxGeometry args={size}/><meshStandardMaterial color={paint} roughness={.5} metalness={.32}/></mesh>;
}
function Rod({at,h,r=.016,angle=0}){
  return <mesh position={at} rotation={[0,0,angle]}><cylinderGeometry args={[r,r,h,16]}/><meshStandardMaterial color={zinc} metalness={.45} roughness={.36}/></mesh>;
}
function lidShape(){
  const s=new Shape();
  const pts=[[-1.15,-1.01],[-.91,-1.404],[.91,-1.404],[1.15,-1.01],[1.15,1.01],[.91,1.404],[-.91,1.404],[-1.15,1.01]];
  pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  return new ExtrudeGeometry(s,{depth:.034,bevelSize:.006,bevelThickness:.005,bevelSegments:2});
}
const lid=lidShape();
const handle=new TubeGeometry(new CatmullRomCurve3([[-.1,0],[-.1,.074],[-.088,.09],[.088,.09],[.1,.074],[.1,0]].map(([z,y])=>new Vector3(0,y,z))),32,.01,10,false);
function Roof({raised}){
  return <group position={[0,1.231+(raised?.53:0),0]}>
    <mesh geometry={lid} rotation={[-Math.PI/2,0,0]}><meshStandardMaterial color="#588ba6" metalness={.35} roughness={.5}/></mesh>
    {Array.from({length:10},(_,i)=><Part key={i} at={[0,.046,(i-4.5)*.211]} size={[2.16,.028,.092]} paint="#699bb3"/>)}
    {sides.map(x=>sides.map(z=><group key={x+":"+z} position={[x*.68,.043,z*.49]}>
      <group rotation={[0,0,raised?0:x*1.48]}><mesh geometry={handle}><meshStandardMaterial color={zinc}/></mesh></group>
      {sides.map(k=><Part key={k} at={[0,.004,k*.1]} size={[.088,.033,.05]} paint={trim}/>)}
    </group>))}
  </group>;
}
function Door({side,open}){
  const hinge=useRef(null);
  const progress=useRef(0);
  // Visual swing only. Keep the leaf and all fittings in one local frame.
  useFrame((_,dt)=>{
    const target=open?1:0;
    if(progress.current===target || !hinge.current)return;
    const step=window.matchMedia("(prefers-reduced-motion: reduce)").matches?1:Math.min(dt,.06)/.85;
    const t=progress.current=open?Math.min(1,progress.current+step):Math.max(0,progress.current-step);
    hinge.current.rotation.y=side*(160*Math.PI/180)*t*t*(3-2*t);
  });
  return <group ref={hinge} position={[side*1.181,.521,1.505]}>
    <group position={[-side*.597,0,-.079]}>
    <Part at={[0,0,0]} size={[1.16,1.034,.022]} paint={trim}/>
    {[-2,-1,0,1,2].map(i=><Part key={i} at={[0,i*.196,.021]} size={[1.096,.148,.036]}/>)}
    {[-.425,.425].map(y=><Part key={y} at={[side*.521,y,.047]} size={[.155,.064,.037]} paint={zinc}/>)}
    {[.17,.59].map(x=><group key={x} position={[side*(x-.584),0,.052]}>
      <Rod at={[0,0,0]} h={1.17}/>
      {[-.5,-.36,.36,.5].map(y=><Part key={y} at={[0,y,0]} size={[.062,.048,.032]} paint={zinc}/>)}
      <Rod at={[side*.085,-.026,.016]} h={.21} angle={Math.PI/2} r={.012}/>
      <Part at={[side*.17,-.026,.016]} size={[.052,.088,.036]} paint={trim}/>
    </group>)}
    </group>
  </group>;
}
export default function AlgecoShell({container:c,mode,doorsOpen}){
  const cut=mode==="inside";
  const w=c.width,l=c.length,b=-.162,t=b+c.height;
  const rail=(w-c.topOpeningWidth)/2,end=(l-c.topOpeningLength)/2;
  return <group>
    <Part at={[0,-.014,0]} size={[c.usableWidth,.028,c.usableLength]} paint="#586571"/>
    <Part at={[0,.53,-l/2+.061]} size={[2.32,1.075,.032]}/>
    {Array.from({length:8},(_,i)=><Part key={i} at={[(i-3.5)*.25,.53,-l/2+.025]} size={[.122,1.075,.044]}/>)}
    {sides.map(k=><group key={k}>
      {(!cut||k<0)&&<> <Part at={[k*1.181,.53,0]} size={[.012,1.08,2.69]}/>
      {Array.from({length:12},(_,i)=><Part key={i} at={[k*1.199,.53,(i-5.5)*.215]} size={[.031,1.08,.107]}/>)}
      </>}<Part at={[k*(w-rail)/2,t-.105,0]} size={[rail,.177,l-.34]} paint={trim}/>
      <Part at={[0,(t+c.doorOpeningHeight)/2,k*(l-end)/2]} size={[w-.21,t-c.doorOpeningHeight,end]} paint={trim}/>
      <Part at={[0,b+.078,k*(l/2-.065)]} size={[w-.2,.156,.13]} paint={trim}/>
      <Part at={[k*1.158,b+.077,0]} size={[.114,.154,.595]} paint={trim}/>
      {sides.map(j=><group key={j}>
        <Part at={[k*1.158,b+.077,j*(.6025+l/2)/2]} size={[.114,.154,l/2-.6025]} paint={trim}/>
        <Part at={[k*1.191,b+.137,j*.45]} size={[.05,.034,.305]} paint={zinc}/>
        <Part at={[k*1.191,b+.009,j*.45]} size={[.05,.018,.305]} paint={trim}/>
        <Part at={[k*(w+c.doorOpeningWidth)/4,.55,j*1.386]} size={[(w-c.doorOpeningWidth)/2,1.18,.17]} paint={trim}/>
        <Part at={[k*1.207,1.052,j*.8405]} size={[.019,.296,.074]} paint={zinc}/>
        <Part at={[k*1.215,1.035,j*.8405]} size={[.008,.149,.046]} paint={black}/>
        {[b+.059,t-.059].map(y=><group key={y} position={[k*(w/2-.081),y,j*(l/2-.089)]}>
          <Part at={[0,0,0]} size={[.162,.118,.178]} paint="#456580"/>
          <mesh position={[0,.059,0]} scale={[.032,.002,.061]}><sphereGeometry args={[1,16,10]}/><meshBasicMaterial color={black}/></mesh>
          <mesh position={[0,0,j*.089]} scale={[.033,.039,.002]}><sphereGeometry args={[1,16,10]}/><meshBasicMaterial color={black}/></mesh>
        </group>)}
      </group>)}
      {!cut&&<Door side={k} open={doorsOpen}/>}
    </group>)}
    {!cut&&mode!=="top" && <Roof raised={mode==="raised"}/>}
    
  </group>;
}
