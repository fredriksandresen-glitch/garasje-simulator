export const kinds = [
  { name:"210 l tønner", label:"Tønner", color:"#236b74", per:12, eq:1 },
  { name:"Eksisterende stålkasser", label:"Eksist.", color:"#9b287d", per:1, eq:6 },
  { name:"Nye stålkasser", label:"Nye", color:"#d34aac", per:2, eq:6 },
  { name:"Kokiller", label:"Kokiller", color:"#97631a", per:4, eq:2 }
];
// Positions traced from the supplied ARK illustration. Dashed areas are excluded.
export const slots=[];
function add(room,x,y,kind){
  slots.push({id:room+"-"+(slots.length+1),room,x,y,kind});
}
for(let row=0;row<8;row++){
  for(let col=0;col<4;col++){
    if(row>0 || col<2) add(1,213+84*col,371+69.3*row,0);
    if(col===0 && (row===0 || row===4))continue;
    add(2,698+84*col,371+69.3*row,row<4?2:row===7&&col===3?3:0);
  }
}
for(let row=0;row<3;row++)for(let col=0;col<2;col++)add(3,866+84*col,116+69.3*row,row<2?1:2);

export function calculateArk(counts,levels,kokille,include3,blocked){
  const groups=kinds.map((k,i)=>{
    const per=i===3?kokille:k.per;
    const containers=Math.ceil(counts[i]/per);
    return {...k,per,containers,needed:Math.ceil(containers/levels),remaining:containers};
  });
  const cells=slots.map(s=>({...s,disabled:(!include3&&s.room===3)||blocked.includes(s.id)}));
  function place(cell,i){
    const g=groups[i];
    if(cell.disabled||cell.used||!g.remaining)return;
    cell.used=Math.min(levels,g.remaining);
    cell.cargo=i;
    g.remaining-=cell.used;
  }
  cells.forEach(c=>place(c,c.kind));
  cells.forEach(c=>groups.forEach((_,i)=>place(c,i)));
  return {cells,groups,available:cells.filter(c=>!c.disabled).length,needed:groups.reduce((a,g)=>a+g.needed,0),eq:counts.reduce((a,n,i)=>a+n*kinds[i].eq,0)};
}
