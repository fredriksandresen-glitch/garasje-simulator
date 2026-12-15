// Approximate internal dimensions read from the ARK plan. Coordinates start
// at each room's lower left. Hatched working areas are never storage.
const mainLength=24.115;
function hall(n){
  const left=n===1;
  return {key:"lager"+n,label:"Lager "+n,x:left?0:17.35,y:0,width:16.85,usableLength:mainLength,
    obstructions:[{key:"sluse"+n,label:"Personsluse "+n,x:left?12:0,y:mainLength-1.8,width:4.85,length:1.8}],
    working:left?[{x:7.62,y:20.53,width:2.9,length:2.4}]:[{x:2.9,y:9.27,width:2.8,length:2.3}]};
}
export const arkRooms=[hall(1),hall(2),{key:"lager3",label:"Lager 3",x:26.35,y:24.6,width:7.85,usableLength:9.4,obstructions:[],working:[]}];
export const arkLoads={drum210:2070,steel1:0,steel2:134,legacy:16,steel3:0,steel4:0,kokille:15};
export const arkDefaults={selectedStudyContainers:["hardtop10hhbk2"],heightLimit:5.8,halfHeightStackLimit:4,wallClearance:.6,doorClearance:.6,aisleGap:.3,rotateContainers:true,customLoads:arkLoads,activeConstraints:["kokillePacking","steelPacking","drumPacking"],steelPackLimit:2,containerGrossLimit:10160};
function overlap(a,b){
  return a.x<b.x+b.width && b.x<a.x+a.width && a.y<b.y+b.length && b.y<a.y+a.length;
}
export function arkGrid({room,containerPlacement:p,wallClearance:w,doorClearance:d,aisleGap:g,includeMarkedAreas,transportAisleWidth,reserved}){
  const width=Math.max(0,room.width-2*w),length=Math.max(0,room.usableLength-w-Math.max(w,d));
  const aisle=Math.min(width,transportAisleWidth);
  const transportAisle=aisle?{x:(room.width-aisle)/2,y:w,width:aisle,length}:null;
  const zones=aisle?[[w,(width-aisle)/2],[(room.width+aisle)/2,(width-aisle)/2]]:[[w,width]];
  const fit=(a,b)=>Math.max(0,Math.floor((a+g+1e-8)/(b+g)));
  const cols=fit(length,p.length),slots=[];
  let rows=0;
  const fixed=room.working.map(r=>({...r,label:"Arbeidsfelt"}));
  if(!includeMarkedAreas)fixed.push(...room.obstructions);
  let effectiveArea=0;
  zones.forEach(([start,size],z)=>{
    const count=fit(size,p.width);
    rows+=count;
    const spare=size-count*p.width-(count-1)*g;
    const anchor=aisle||room.key==="lager3"?.5:room.key==="lager1"?.18:.82;
    const x0=start+spare*anchor;
    const y0=w+(length-cols*p.length-(cols-1)*g)/2;
    effectiveArea+=size*length;
    for(const a of fixed)effectiveArea-=Math.max(0,Math.min(start+size,a.x+a.width)-Math.max(start,a.x))*Math.max(0,Math.min(w+length,a.y+a.length)-Math.max(w,a.y));
    for(let j=0;j<cols;j++)for(let i=0;i<count;i++){
      const s={key:[room.key,z,j,i].join("-"),x:x0+i*(p.width+g),y:y0+j*(p.length+g),...p};
      const obstacle=fixed.find(a=>overlap(a,s));
      s.blockedBy=obstacle||(reserved.includes(s.key)?{label:"Reservert"}:null);
      s.blocked=!!s.blockedBy;
      s.canToggle=!obstacle;
      s.preferred=room.key==="lager3"?(j===0?"steel2":"legacy"):room.key==="lager1"?"drum210":j>=cols/2?"steel2":j===0&&i===count-1?"kokille":"drum210";
      slots.push(s);
    }
  });
  return {slots,cols,rows,transportAisle,effectiveArea};
}
export function distributeArk(rooms,queue){
  const free=rooms.flatMap(r=>r.availableSlots);
  const pools=new Map();
  for(const stack of queue){
    if(!pools.has(stack.load.key))pools.set(stack.load.key,[]);
    pools.get(stack.load.key).push(stack);
  }
  const assigned=free.map(s=>pools.get(s.preferred)?.shift());
  const rest=[...pools.values()].flat();
  return assigned.map(stack=>stack||rest.shift());
}
