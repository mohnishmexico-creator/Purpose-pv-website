import test from "node:test";
import assert from "node:assert/strict";
import { thaliRemaining, exceedsThaliLimit, THALI_HOURLY_LIMIT, isThaliArrivalRestricted } from "../thali-rules.mjs";

test("hourly Thali capacity is 20 guests",()=>{
  assert.equal(THALI_HOURLY_LIMIT,20);
});
test("allows exactly 20 Thali guests in an hour",()=>{
  assert.equal(exceedsThaliLimit(0,20),false);
  assert.equal(thaliRemaining(0),20);
});
test("rejects a booking that would exceed 20",()=>{
  assert.equal(exceedsThaliLimit(17,4),true);
  assert.equal(thaliRemaining(17),3);
});
test("allows remaining capacity exactly",()=>{
  assert.equal(exceedsThaliLimit(16,4),false);
  assert.equal(thaliRemaining(16),4);
});
test("does not offer negative remaining capacity",()=>{
  assert.equal(thaliRemaining(23),0);
  assert.equal(exceedsThaliLimit(23,1),true);
});

test("Dec 31 cutoff is exclusive at 19:00 and only for positive Thali counts",()=>{
  for(const t of ["17:00","17:30","18:00","18:30"])assert.equal(isThaliArrivalRestricted("2026-12-31",t,2),false);
  for(const t of ["19:00","19:30","20:00","20:15","20:30","20:45","21:00","21:15"]){
    assert.equal(isThaliArrivalRestricted("2026-12-31",t,1),true);
    assert.equal(isThaliArrivalRestricted("2026-12-31",t,0),false);
    assert.equal(isThaliArrivalRestricted("2027-01-07",t,2),false);
    assert.equal(isThaliArrivalRestricted("2026-12-24",t,2),false);
  }
});
test("Existing late Thali bookings remain grandfathered; no new late guests or late rescheduling",()=>{
 const current={start_time:"19:00",thali_count:2};
 assert.equal(isThaliArrivalRestricted("2026-12-31","19:00",2,current),false);
 assert.equal(isThaliArrivalRestricted("2026-12-31","19:00",1,current),false);
 assert.equal(isThaliArrivalRestricted("2026-12-31","19:00",3,current),true);
 assert.equal(isThaliArrivalRestricted("2026-12-31","19:30",2,current),true);
 assert.equal(isThaliArrivalRestricted("2026-12-31","18:30",2,current),false);
});
