export function planZones(room){
  const zones=[],ext=room.extension
  for(const b of room.obstructions||[]){
    const joint=ext?Math.max(0,b.y+b.length-ext.y):0
    zones.push({...b,length:b.length-joint,active:room.includeMarkedAreas,kind:"yellow"})
    if(joint)zones.push({...b,key:"joint",label:"Fellesfelt",y:ext.y,length:joint,active:room.includeMarkedAreas&&room.useLager2Extension,kind:"joint"})
  }
  if(ext){
    const w=zones.find(z=>z.kind==="joint")?.width||0
    zones.push({...ext,x:ext.x+w,width:ext.width-w,active:room.useLager2Extension,kind:"pink"})
  }
  return zones
}
