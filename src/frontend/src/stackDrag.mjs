export function targetLevel(from,dy,pitch,count){
  return Math.max(0,Math.min(count-1,from+Math.round(-dy/pitch)))
}
export function reorderLevels(levels,from,to){
  if(from===to||Math.min(from,to)<0||Math.max(from,to)>=levels.length)return levels
  const next=levels.slice()
  const [moved]=next.splice(from,1)
  next.splice(to,0,moved)
  return next
}
