import React from 'react'
import {Canvas} from '@react-three/fiber'
import {OrbitControls,Line} from '@react-three/drei'
import AlgecoShell from './AlgecoShell.jsx'
function Block({at,size,color}){
 return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.65}/></mesh>
}
export default function CraneScene({p,c,r,room}){
 const half=room/2,steel='#486074',gold='#eb9c24',green='#168977',red='#c7392c'
 const high=Math.max(p.roof,r.need,10)
 return <Canvas camera={{position:[11,12,19],fov:43}} dpr={[1,1.6]} gl={{antialias:true}}>
   <ambientLight intensity={1.35}/><directionalLight position={[4,12,6]} intensity={2.25}/>
   <Block at={[0,-.07,0]} size={[room,.14,7]} color="#c8d6db"/>
   {[-1,1].map(i=><group key={i}>
     <Block at={[i*(half-.12),r.under-.13,0]} size={[.24,.26,7]} color={steel}/>
     {[-3.25,3.25].map(z=><Block key={z} at={[i*(half-.12),p.roof/2,z]} size={[.22,p.roof,.22]} color="#899ea8"/>)}
     <Line points={[[-half,p.roof,3.25*i],[half,p.roof,3.25*i]]} color="#627e8e" lineWidth={2} dashed dashSize={.25} gapSize={.18}/>
     <Block at={[0,r.under+p.bridge*.34,i*.7]} size={[room,p.bridge*.68,.29]} color={gold}/>
     <Block at={[p.offset,r.deck+p.beam/2,i*(p.length-.13)/2]} size={[p.width,p.beam,.13]} color={green}/>
     <Block at={[p.offset+i*(p.width-.14)/2,r.deck+p.beam/2,0]} size={[.14,p.beam,p.length]} color={green}/>
     {[-1,1].map(j=><Line key={j} points={[[p.offset+i*.46,r.under,j*.51],[p.offset+i*(p.width-.14)/2,r.yoke,j*(p.length-.13)/2]]} color={r.free<0?red:'#233b4a'} lineWidth={2}/>)}
   </group>)}
   <Block at={[p.offset,r.under+.84*p.bridge,0]} size={[1.6,.32*p.bridge,1.95]} color="#33485b"/>
   <Block at={[p.offset,r.under-p.head/2,0]} size={[.72,p.head,.72]} color={r.free<0?red:steel}/>
   {Array.from({length:p.levels-(p.over?0:1)},(_,i)=><group key={i} position={[0,i*c.height+.162,0]}><AlgecoShell container={c} mode="closed" doorsOpen={false}/></group>)}
   <group position={[p.offset,r.base+.162,0]}><AlgecoShell container={c} mode="closed" doorsOpen={false}/></group>
   <OrbitControls makeDefault target={[0,high*.43,0]} minDistance={3} maxDistance={55} maxPolarAngle={1.55}/>
 </Canvas>
}
