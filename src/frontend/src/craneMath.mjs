export const initial={roof:12,levels:5,over:true,gap:.3,head:.8,bridge:1,top:.3,beam:.45,length:2.991,width:2.438,offset:0,side:.5}
export function study(p,c,room){
 const stack=p.levels*c.height,below=p.over?stack:stack-c.height
 const base=below+p.gap,deck=base+c.height,yoke=deck+p.beam
 const bridgeTop=p.roof-p.top,under=bridgeTop-p.bridge
 const need=yoke+p.head+p.bridge+p.top,free=under-yoke-p.head
 const reach=room/2-Math.abs(p.offset)-Math.max(c.width,p.width)/2
 return {stack,below,base,deck,yoke,bridgeTop,under,need,free,reach,
   max:Math.max(0,Math.floor((p.roof-p.top-p.bridge-p.head-p.beam-p.gap+1e-8)/c.height)-(p.over?1:0))}
}
