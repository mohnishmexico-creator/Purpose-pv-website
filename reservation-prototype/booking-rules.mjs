export function seatingDuration(party,time){
  return ({"20:15":105,"20:30":90,"20:45":75,"21:00":60,"21:15":45})[time] ?? 120;
}
export function weekdayForDate(date){
  return new Date(date+"T12:00:00Z").getUTCDay();
}
export function isArrivalTime(time){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time||"")) return false;
  return (time>="17:00"&&time<="20:00"&&Number(time.slice(3,5))%30===0)||["20:15","20:30","20:45","21:00","21:15"].includes(time);
}

export function isBeyondBookingWindow(date,today,maxDays=28){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date||"")||!/^\d{4}-\d{2}-\d{2}$/.test(today||"")) return true;
  const target=Date.parse(date+"T12:00:00Z"),start=Date.parse(today+"T12:00:00Z");
  if(!Number.isFinite(target)||!Number.isFinite(start)) return true;
  const days=(target-start)/86400000;
  return days<0||days>maxDays;
}

// Online guest bookings start tomorrow before 14:00 local time; staff bookings are not restricted.
export function isNextDayCutoff(date,today,time){
  return time>="14:00" && Date.parse(date+"T12:00:00Z")-Date.parse(today+"T12:00:00Z")===86400000;
}
export function nextDayCutoffMessage(language="en"){
  return language==="es"?"Las reservaciones para el día siguiente deben realizarse antes de las 2:00 pm, hora de Puerto Vallarta.":"Next-day reservations must be made before 2:00 pm, Puerto Vallarta time.";
}
export function isGuestBookingDateAllowed(date,today,time="00:00"){
  return date>today && !isBeyondBookingWindow(date,today,28) && !isNextDayCutoff(date,today,time);
}

export const ONLINE_MAX_PARTY=6;
export const STAFF_MAX_PARTY=36;
export function validPartySize(party,max){return Number.isInteger(party)&&party>=1&&party<=max;}
export function largePartyMessage(language="en"){
  return language==="es"?"La atención telefónica está reservada exclusivamente para grupos de 7 personas o más. Por favor, llámanos con anticipación al +52 322 109 0525.":"Telephone inquiries are reserved exclusively for parties of 7 or more. Please call in advance at +52 322 109 0525.";
}
