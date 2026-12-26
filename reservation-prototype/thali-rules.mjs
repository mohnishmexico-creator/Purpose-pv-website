export const THALI_HOURLY_LIMIT = 20;
export function thaliRemaining(used){
  return Math.max(0,THALI_HOURLY_LIMIT-Math.max(0,Number(used)||0));
}
export function exceedsThaliLimit(used,requested){
  return Math.max(0,Number(used)||0)+Math.max(0,Number(requested)||0)>THALI_HOURLY_LIMIT;
}

export const THALI_CUTOFF_DATE = "2026-12-31";
export const THALI_CUTOFF_TIME = "19:00";
export function isThaliArrivalRestricted(date,time,count,current=null){
  if(date!==THALI_CUTOFF_DATE || Number(count)<=0 || time<THALI_CUTOFF_TIME) return false;
  return !(current && time===current.start_time && Number(count)<=Number(current.thali_count));
}
export function thaliCutoffMessage(language="en"){
  return language==="es"?"El 31 de diciembre, el Thali solo está disponible de 5 a 7 pm. Elige una llegada antes de las 7 pm o el menú a la carta.":"On December 31, Thali is available from 5 to 7 pm only. Choose an arrival before 7 pm or the à la carte menu.";
}
