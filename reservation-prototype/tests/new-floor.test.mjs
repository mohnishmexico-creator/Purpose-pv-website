import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseCombinedTables} from '../allocation.mjs';
import {validPartySize,ONLINE_MAX_PARTY,STAFF_MAX_PARTY,largePartyMessage} from '../booking-rules.mjs';
const date='2026-12-27',floor=[4,2,4,4,4,4,2].map((capacity,i)=>({id:i+1,capacity}));
const pick=(party,bookings=[])=>chooseCombinedTables(floor,bookings,date,'17:00',date,'19:00',party);
test('online accepts up to twelve; staff up to 36',()=>{
 assert.equal(validPartySize(12,ONLINE_MAX_PARTY),true);assert.equal(validPartySize(13,ONLINE_MAX_PARTY),false);
 assert.equal(validPartySize(36,STAFF_MAX_PARTY),true);assert.equal(validPartySize(37,STAFF_MAX_PARTY),false);
 assert.match(largePartyMessage('es'),/más de 12 personas/);assert.match(largePartyMessage(),/more than 12/);
});
test('one to four use fitting single tables, five and six combine',()=>{
 assert.deepEqual(pick(2),[2]);assert.deepEqual(pick(4),[1]);assert.deepEqual(pick(5),[1,2]);assert.deepEqual(pick(6),[1,2]);
 assert.equal(pick(25),null);assert.equal(pick(24).length,7);
});
test('manual or unresolved seating prevents automatic bookings during its interval',()=>{
 const b={table_id:null,reservation_date:date,start_time:'17:00',end_date:date,end_time:'18:00'};
 assert.equal(pick(2,[b]),null);
 assert.deepEqual(chooseCombinedTables(floor,[b],date,'18:00',date,'20:00',2),[2]);
});
