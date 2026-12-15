export function sumTI(raw) {
  const parts = raw.split(";").map(x => x.trim());
  if (!parts.every(x => /^\d{1,5}([.,]\d)?$/.test(x))) return null;
  return parts.reduce((sum,x) => sum + Math.round(Number(x.replace(",", "."))*10),0)/10;
}
export function assessTI(containers, other) {
  const sums = containers.map(sumTI);
  const extra = sumTI(other);
  const vehicle = !sums.length || sums.includes(null) || extra === null ? null :
    Math.round(sums.reduce((n,x)=>n+x,extra)*10)/10;
  return {sums,vehicle};
}
