export function cargoPositions({rows,cols,itemWidth,itemLength,usedHeight}, spacing) {
  const across=Math.max(1,cols), deep=Math.max(1,rows);
  // Rear row first. The next item never traverses an occupied row.
  return Array.from({length:across*deep},(_,i)=>[
    (i%across-(across-1)/2)*(itemWidth+spacing),
    usedHeight/2,
    (Math.floor(i/across)-(deep-1)/2)*(itemLength+spacing)
  ]);
}

export function entryFrame(seconds,count,duration) {
  const time=Math.min(count,Math.max(0,seconds/duration));
  const done=Math.floor(time);
  const t=time-done;
  return {done,progress:t*t*(3-2*t)};
}
