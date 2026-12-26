export function overlaps(aDate,aStart,aEndDate,aEnd,bDate,bStart,bEndDate,bEnd){
  const a0=Date.parse(aDate+"T"+aStart+"Z"),a1=Date.parse(aEndDate+"T"+aEnd+"Z");
  const b0=Date.parse(bDate+"T"+bStart+"Z"),b1=Date.parse(bEndDate+"T"+bEnd+"Z");
  return a0<b1 && b0<a1;
}

export function chooseTables(tables,bookings,date,start,endDate,endTime,party){
  const free=tables.filter(t=>!bookings.some(b=>Number(b.table_id)===Number(t.id)&&
    overlaps(date,start,endDate,endTime,b.reservation_date,b.start_time,b.end_date,b.end_time)));
  const suitable=free
    .filter(t=>Number(t.capacity)>=Number(party))
    .sort((a,b)=>Number(a.capacity)-Number(b.capacity)||Number(a.id)-Number(b.id));
  return suitable.length?[Number(suitable[0].id)]:null;
}


// Prefer a single fitting table; otherwise choose the smallest fitting combination.
// All supplied tables must be active. A null table_id marks an unresolved seating
// arrangement, so automatic assignments pause for that overlapping interval.
export function chooseCombinedTables(tables,bookings,date,start,endDate,endTime,party){
  if(bookings.some(b=>b.table_id==null&&overlaps(date,start,endDate,endTime,b.reservation_date,b.start_time,b.end_date,b.end_time)))return null;
  const single=chooseTables(tables,bookings,date,start,endDate,endTime,party);
  if(single)return single;
  const free=tables.filter(t=>!bookings.some(b=>Number(b.table_id)===Number(t.id)&&overlaps(date,start,endDate,endTime,b.reservation_date,b.start_time,b.end_date,b.end_time))).sort((a,b)=>a.id-b.id);
  let best=null;
  for(let mask=1;mask<(1<<free.length);mask++){
    const chosen=free.filter((_,i)=>mask&(1<<i));
    const capacity=chosen.reduce((n,t)=>n+Number(t.capacity),0);
    if(capacity<party)continue;
    if(!best||capacity<best.capacity||(capacity===best.capacity&&chosen.length<best.ids.length))
      best={capacity,ids:chosen.map(t=>Number(t.id))};
  }
  return best?.ids??null;
}
