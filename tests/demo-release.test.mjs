import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {TRIP,DAYS,PLACES} from '../data.mjs';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');

test('public release contains only explicitly fictional demo trip records',()=>{
 assert.equal(TRIP.demo,true);assert.deepEqual(TRIP.hotels,[]);assert.deepEqual(TRIP.flights,[]);assert.deepEqual(TRIP.bookings,[]);
 assert.equal(DAYS.length,4);const places=Array.isArray(PLACES)?PLACES:Object.values(PLACES);
 assert.ok(places.length>=8);assert.ok(places.every(p=>p.kind!=='hotel'));
 for(const day of DAYS){assert.match(day.date,/^2099-/);for(const stop of day.stops)assert.ok(places.some(p=>p.id===stop.placeId));}
});

test('demo shell removes API-key entry and localhost iframe and isolates demo journals',async()=>{
 const html=await read('index.html'),app=await read('app.js');
 assert.doesNotMatch(html,/api-key-input|localhost:8766|2027-0[12]-/);
 assert.match(html,/id="demo-logout"/);assert.match(html,/id="demo-user"/);
 assert.match(html,/<main id="main" hidden/);
 assert.match(app,/family-trip-demo-v2/);assert.match(app,/storageNamespace\+'-photos'/);
 assert.doesNotMatch(app,/['"]family-trip-v1['"]|['"]family-trip-photos['"]/);
});

test('demo upgrade bypasses legacy asset caches and registers a demo-only offline shell',async()=>{
 const html=await read('index.html'),sw=await read('sw.js');
 assert.match(html,/local-preview\.mjs\?v=private-v1/);assert.match(html,/styles\.css\?v=private-v1/);
 assert.match(html,/demo-update\.mjs\?v=private-v1/);
 assert.match(sw,/family-trip-private-shell-v1/);assert.match(sw,/skipWaiting/);
 assert.match(sw,/firebase-public\.mjs\?v=private-v1/);
 assert.match(sw,/family-trip-shell-/);
});
