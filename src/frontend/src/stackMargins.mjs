export function margins(l,s){
 const values=[["Nyttelast",s.payload,l.payloadWeight],["Bruttovekt",s.maxGross,l.grossWeight]]
 const known=values.filter(([,max,val])=>max>0&&Number.isFinite(val))
 const rest=known.length?Math.min(...known.map(([,max,val])=>max-val)):null
 const kg=v=>Math.abs(v).toLocaleString("nb-NO",{maximumFractionDigits:3})+" kg"
 const label=v=>v<0?kg(v)+" over":v===0?"På grensen":kg(v)+" igjen"
 return {rest,perUnit:rest!==null&&l.quantity>0?label(rest/l.quantity)+" per kolli ved lik fordeling":"",summary:rest===null?"Ukjent grense":label(rest),
 details:known.map(([name,max,val])=>name+" "+kg(val)+" av "+kg(max)+" · "+label(max-val)),
 reduction:rest<0?"Reduser lasten med minst "+kg(rest)+(l.unitWeight>0?" · "+Math.ceil(-rest/l.unitWeight)+" færre kolli ved samme stykkvekt":""):""}
}
