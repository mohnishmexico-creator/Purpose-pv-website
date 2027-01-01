import { ARRIVAL_TIMES } from "./booking-rules.mjs";
export const THALI_CUTOFF_DATE = "2026-12-31";
export const THALI_CUTOFF_TIME = "19:00";
export function thaliSeatings(date){return date===THALI_CUTOFF_DATE?["17:00"]:[...ARRIVAL_TIMES];}
export function isThaliArrivalRestricted(date,time,count,current=null){
 if(Number(count)<=0)return false;
 if(current&&date===(current.reservation_date??date)&&time===current.start_time)return false;
 return !thaliSeatings(date).includes(time);
}
export function thaliCutoffMessage(language="en",date=""){
 return language==="es"?(date===THALI_CUTOFF_DATE?"El 31 de diciembre, Thali solo está disponible a las 5 pm.":"Elige un horario a las 5:00 o 7:30 pm."):(date===THALI_CUTOFF_DATE?"On December 31, Thali is available at the 5 pm seating only.":"Please choose the 5:00 or 7:30 pm seating.");
}
