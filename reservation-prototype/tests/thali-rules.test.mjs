import test from "node:test";
import assert from "node:assert/strict";
import {isThaliArrivalRestricted,thaliSeatings} from "../thali-rules.mjs";
test("daily thali uses two seatings without a separate count limit",()=>{
 for(const date of ["2027-01-02","2027-01-03","2027-01-05","2027-01-07"]){
  assert.deepEqual(thaliSeatings(date),["17:00","19:30"]);
  for(const count of [1,12,20,32,36])for(const time of ["17:00","19:30"])assert.equal(isThaliArrivalRestricted(date,time,count),false);
  for(const time of ["17:30","19:00","21:00"])assert.equal(isThaliArrivalRestricted(date,time,1),true);
 }
});
test("preserve historical bookings and Dec 31 exception",()=>{
 const current={reservation_date:"2027-01-07",start_time:"18:00",thali_count:2};
 assert.equal(isThaliArrivalRestricted("2027-01-07","18:00",2,current),false);
 assert.deepEqual(thaliSeatings("2026-12-31"),["17:00"]);
});
