import test from "node:test";
import assert from "node:assert/strict";
import { seatingDuration, weekdayForDate, isArrivalTime, isBeyondBookingWindow, isGuestBookingDateAllowed, isNextDayCutoff } from "../booking-rules.mjs";

test("seating duration follows arrival time",()=>{
  for(const party of [1,2,3,4,5,6,7,8]) assert.equal(seatingDuration(party,"17:00"),120);
  assert.equal(seatingDuration(2,"20:00"),120);
  assert.equal(seatingDuration(8,"20:00"),120);
  for(const [time,duration] of [["20:15",105],["20:30",90],["20:45",75],["21:00",60],["21:15",45]]) for(const party of [1,2,3,4,5,6,7,8]) assert.equal(seatingDuration(party,time),duration);
});
test("only two arrival times are accepted",()=>{
  for(const t of ["17:00","19:30"])
    assert.equal(isArrivalTime(t),true,t);
  for(const t of ["16:30","17:15","17:30","18:00","18:30","19:00","20:00","20:10","20:15","20:30","20:45","21:00","21:15","21:30","22:00","bad"])
    assert.equal(isArrivalTime(t),false,t);
});
test("weekday calculation uses the supplied calendar date",()=>{
  assert.equal(weekdayForDate("2026-11-16"),1);
  assert.equal(weekdayForDate("2026-11-19"),4);
  assert.equal(weekdayForDate("2026-11-15"),0);
});

test("booking window allows today through 28 days ahead and rejects day 29",()=>{
  assert.equal(isBeyondBookingWindow("2026-11-15","2026-11-15"),false);
  assert.equal(isBeyondBookingWindow("2026-12-13","2026-11-15"),false);
  assert.equal(isBeyondBookingWindow("2026-12-14","2026-11-15"),true);
  assert.equal(isBeyondBookingWindow("2026-11-14","2026-11-15"),true);
  assert.equal(isBeyondBookingWindow("not-a-date","2026-11-15"),true);
});

test("online dates start tomorrow and staff window stays unchanged",()=>{
  assert.equal(isGuestBookingDateAllowed("2026-12-25","2026-12-25"),false);
  assert.equal(isGuestBookingDateAllowed("2026-12-26","2026-12-25"),true);
  assert.equal(isGuestBookingDateAllowed("2027-01-22","2026-12-25"),true);
  assert.equal(isGuestBookingDateAllowed("2027-01-23","2026-12-25"),false);
  assert.equal(isBeyondBookingWindow("2026-12-25","2026-12-25"),false);
});


test("next-day cutoff is 14:00 local time, including across month and year boundaries",()=>{
  for(const today of ["2026-12-31","2027-01-31","2028-02-29"]){
    const target=new Date(Date.parse(today+"T12:00:00Z")+86400000).toISOString().slice(0,10);
    const later=new Date(Date.parse(today+"T12:00:00Z")+2*86400000).toISOString().slice(0,10);
    assert.equal(isGuestBookingDateAllowed(target,today,"13:59"),true);
    assert.equal(isGuestBookingDateAllowed(target,today,"14:00"),false);
    assert.equal(isNextDayCutoff(target,today,"23:59"),true);
    assert.equal(isGuestBookingDateAllowed(later,today,"23:59"),true);
    assert.equal(isGuestBookingDateAllowed(today,today,"10:00"),false);
    assert.equal(isBeyondBookingWindow(target,today),false);
  }
});

import {ONLINE_MAX_PARTY,SEATING_CAPACITY,validPartySize,largePartyMessage} from "../booking-rules.mjs";
test("12 guests online, 32 seats per seating",()=>{assert.equal(ONLINE_MAX_PARTY,12);assert.equal(SEATING_CAPACITY,32);assert.equal(validPartySize(12,ONLINE_MAX_PARTY),true);assert.equal(validPartySize(13,ONLINE_MAX_PARTY),false);assert.match(largePartyMessage(),/more than 12/);assert.match(largePartyMessage("es"),/más de 12/);});
