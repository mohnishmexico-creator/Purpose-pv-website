export const THALI_SEATING_LIMIT = 12;
export const THALI_CUTOFF_DATE = "2026-12-31";
export const THALI_CUTOFF_TIME = "19:00";
export function thaliRemaining(used){return Math.max(0,THALI_SEATING_LIMIT-Math.max(0,Number(used)||0));}
export function exceedsThaliLimit(used,requested){return Number(requested)>0&&Math.max(0,Number(used)||0)+Number(requested)>THALI_SEATING_LIMIT;}
export function thaliSeatings(date){return date===THALI_CUTOFF_DATE?["17:00"]:["17:00","19:00","21:00"];}
export function isThaliArrivalRestricted(date,time,count,current=null){
 if(Number(count)<=0)return false;
 if(current&&date===(current.reservation_date??date)&&time===current.start_time&&Number(count)<=Number(current.thali_count))return false;
 return !thaliSeatings(date).includes(time);
}
export function thaliWindow(date,time){
 if(date===THALI_CUTOFF_DATE)return ["17:00","22:00"];
 if(time<"19:00")return ["17:00","19:00"];
 if(time<"21:00")return ["19:00","21:00"];
 return ["21:00","22:00"];
}
export function thaliCutoffMessage(language="en",date=""){
 return language==="es"?(date===THALI_CUTOFF_DATE?"El 31 de diciembre, Thali solo está disponible a las 5 pm.":"Elige un horario de Thali a las 5, 7 o 9 pm."):(date===THALI_CUTOFF_DATE?"On December 31, Thali is available at the 5 pm seating only.":"Please choose a Thali seating at 5, 7 or 9 pm.");
}
