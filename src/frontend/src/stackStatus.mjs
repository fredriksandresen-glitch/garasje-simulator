export function stackStatus(pass,specs,container){
  if(!pass)return "fail"
  const missing=[specs.stackingTestLoad,specs.tare,specs.payload,specs.maxGross,specs.certifiedMax].some(v=>!Number.isFinite(v)||v<=0)
  return missing||container.stackingTestLoadPerPost?"pending":"pass"
}
