export function checkDoor(container,load,result,settings){
  const {pallet,wide,lift,side,above}=settings;
  if([lift,side,above].some(n=>n===""||!Number.isFinite(+n)||+n<0||+n>1000))return null;
  const width=Math.round(1000*container.doorOpeningWidth);
  const height=Math.round(1000*container.doorOpeningHeight);
  const pw=pallet?(wide?1200:800):0,ph=pallet?144:0;
  const cargo=Math.round(1000*result.itemWidth)+(!result.pair&&load.packKey==="drum"&&result.selectedOrientation!=="rotated"?20:0);
  const ch=Math.round(load.size.height*1000);
  const totalH=ch+ph+Number(lift),totalW=Math.max(cargo,pw);
  const gap=(width-totalW)/2,head=height-totalH;
  const freeSide=gap-Number(side),freeTop=head-Number(above);
  const fits=freeSide>=0&&freeTop>=0;
  const overhang=pallet&&(cargo>pw||Math.round(result.itemLength*1000)>(wide?800:1200));
  return {width,height,pw,ph,cargo,ch,totalW,totalH,gap,head,freeSide,freeTop,fits,overhang};
}
