import test from "node:test";
import assert from "node:assert/strict";
import { thaliRemaining, exceedsThaliLimit, THALI_HOURLY_LIMIT } from "../thali-rules.mjs";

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
