import test from 'node:test';
import assert from 'node:assert/strict';
import * as privateTrip from '../private-trip.mjs';
import {serializeBackup,parseBackup} from '../core.mjs';
const {validatePrivateTrip}=privateTrip;

// Synthetic only: never import the original itinerary here.
function fixture(){return {version:1,TRIP:{title:'합성 여행',travelers:'가상 가족',startDate:'2099-06-01',endDate:'2099-06-01',hotels:[{placeId:'inn',name:'가상 숙소',checkIn:'2099-06-01',checkOut:'2099-06-02',nights:1}],flights:[{date:'2099-06-01',from:'가상 출발',to:'가상 도착',departureTime:'미정',arrivalDate:null}],bookings:[],packing:[]},DAYS:[{date:'2099-06-01',city:'가상 도시',title:'합성 하루',summary:'가상 일정',hotelId:'inn',notes:['우천 시 대안 유지'],stops:[{placeId:'inn',time:'미정',mode:'walk',note:'확인 필요'}]}],PLACES:{inn:{id:'inn',name:'가상 숙소',lat:null,lon:null,sourceIds:['ref']}},SOURCES:[{id:'ref',title:'합성 출처',url:'https://example.org/reference'}]};}

function invalid(value){assert.throws(()=>validatePrivateTrip(value),e=>e.code==='invalid'&&e.message==='비공개 여행 자료를 확인할 수 없습니다.');}

test('enforces exactly 700000 UTF8 bytes independently of per-field bounds',()=>{
 const payload=JSON.stringify(fixture());const size=new TextEncoder().encode(payload).length;
 assert.deepEqual(validatePrivateTrip(payload+' '.repeat(700000-size)),validatePrivateTrip(fixture()));
 invalid(payload+' '.repeat(700001-size));
 const f=fixture();f.extra=Array(100).fill('한'.repeat(2400));invalid(f);
});

test('rejects unsafe JSON values, pollution, untrusted URLs and oversized UTF8 payloads',()=>{
 for(const value of ['{private-backend-error',null,[],{...fixture(),version:2},' '.repeat(700001)])invalid(value);
 for(const key of ['__proto__','constructor','prototype']){
  const f=fixture();f.TRIP.extra=JSON.parse(`{"${key}":{"secret":"not echoed"}}`);invalid(f);
 }
 for(const url of ['javascript:alert(1)','data:text/html,test','//example.org','file:///private','https://user:pass@example.org','http://example.org','https://example.org/\nattack']){const f=fixture();f.SOURCES[0].url=url;invalid(f);}
 for(const bad of [Infinity,NaN,()=>{},undefined,1n,new Date()]){const f=fixture();f.TRIP.extra=bad;invalid(f);}
 const cycle=fixture();cycle.TRIP.extra=cycle;invalid(cycle);
 const polluted=fixture();Object.setPrototypeOf(polluted.TRIP,{inherited:true});invalid(polluted);
 const oversized=fixture();oversized.TRIP.extra='한'.repeat(240000);invalid(oversized);
});

test('rejects malformed required schema, dates, stops, coordinates, references and duplicates',()=>{
 const edits=[
  f=>delete f.TRIP,f=>f.DAYS=[],f=>f.PLACES=[],f=>f.SOURCES=null,
  f=>f.TRIP.travelers=[],f=>f.TRIP.startDate='2099-02-29',f=>f.TRIP.endDate='2099-05-31',
  f=>f.DAYS[0].date='2099-06-02',f=>f.DAYS.push(structuredClone(f.DAYS[0])),
  f=>f.DAYS[0].title={},f=>f.DAYS[0].notes=[1],f=>f.DAYS[0].stops=null,
  f=>f.DAYS[0].stops[0].placeId='missing',f=>f.DAYS[0].hotelId='missing',
  f=>f.DAYS[0].stops.push(structuredClone(f.DAYS[0].stops[0])),
  f=>f.DAYS[0].stops[0].time=900,f=>f.DAYS[0].stops[0].time='25:99',f=>f.DAYS[0].stops[0].mode='teleport',
  f=>f.PLACES.inn.lat=91,f=>f.PLACES.inn.lon=-181,f=>f.PLACES.inn.lat='12',f=>f.PLACES.inn.lat=12,
  f=>delete f.PLACES.inn.lon,f=>f.PLACES.inn.name=[],f=>f.PLACES.inn.id='other',
  f=>f.PLACES=[f.PLACES.inn,f.PLACES.inn],f=>f.PLACES.inn.sourceIds=['missing'],
  f=>f.PLACES.inn.sourceIds=['ref','ref'],f=>f.PLACES.inn.openingHours={sourceId:'missing'},
  f=>f.SOURCES.push(f.SOURCES[0]),f=>f.SOURCES[0].title=3,
  f=>f.TRIP.hotels[0].placeId='missing',f=>f.TRIP.hotels[0].checkIn='2099-02-30',
  f=>f.TRIP.hotels[0].nights=-1,f=>f.TRIP.hotels[0].checkOut='2099-05-31',
  f=>f.TRIP.flights[0].date='not a date',f=>f.TRIP.flights[0].arrivalDate='2099-02-30',
  f=>f.TRIP.flights[0].departureTime={},f=>f.TRIP.packing=[{}],f=>f.TRIP.bookings=[{label:1,status:'미정'}],
  f=>f.DAYS=Array.from({length:367},()=>f.DAYS[0]),f=>f.DAYS[0].stops=Array(101).fill(f.DAYS[0].stops[0]),
  f=>f.TRIP.title='x'.repeat(501),f=>f.TRIP.hotels=Array(101).fill(f.TRIP.hotels[0])
 ];
 for(const edit of edits){const f=fixture();edit(f);invalid(f);}
});

function fixtureWithPlaceId(id,array=false){
 const f=fixture();const place={...f.PLACES.inn,id};
 f.PLACES=array?[place]:{[id]:place};
 f.TRIP.hotels[0].placeId=id;f.DAYS[0].hotelId=id;f.DAYS[0].stops[0].placeId=id;
 return f;
}

test('120-character place IDs round-trip mission and note through journal backup',()=>{
 for(const array of [false,true]){
  const id='p'.repeat(120);const trip=validatePrivateTrip(fixtureWithPlaceId(id,array));
  const place=Array.isArray(trip.PLACES)?trip.PLACES[0]:trip.PLACES[id];
  const journal={version:1,missions:{[place.id]:{completed:true,note:'합성 미션',completedAt:'2099-06-01T12:00:00Z'}},notes:{[place.id]:'합성 메모'}};
  assert.deepEqual(parseBackup(serializeBackup(journal)),journal);
 }
});

test('rejects 121-character place IDs before journal persistence',()=>{
 for(const array of [false,true])invalid(fixtureWithPlaceId('p'.repeat(121),array));
});

for(const id of ['constructor','prototype'])test(`rejects array-form place ID ${id} before journal persistence`,()=>{
 invalid(fixtureWithPlaceId(id,true));
});

test('retains source IDs that are not used as journal keys',()=>{
 for(const id of ['s'.repeat(128),'constructor','prototype']){
  const f=fixture();f.SOURCES[0].id=id;f.PLACES.inn.sourceIds=[id];
  assert.equal(validatePrivateTrip(f).SOURCES[0].id,id);
 }
});

test('retains descriptive clock ranges without inventing exact times',()=>{
 const f=fixture();f.DAYS[0].stops[0].time='10:00~11:00 예정';
 assert.equal(validatePrivateTrip(f).DAYS[0].stops[0].time,'10:00~11:00 예정');
});

test('loads only the owner document with ephemeral Bearer auth and no caching',async()=>{
 const signal=new AbortController().signal;let tokenCalls=0,fetchCalls=0;
 const user={uid:'synthetic owner+uid',async getIdToken(){tokenCalls++;return 'synthetic-token';}};
 const fetchImpl=async(url,options)=>{
  fetchCalls++;assert.equal(url,'https://firestore.googleapis.com/v1/projects/family-trip-ff1e3/databases/(default)/documents/users/synthetic%20owner%2Buid/trips/family-2027');
  assert.equal(options.method,'GET');assert.equal(options.cache,'no-store');assert.equal(options.credentials,'omit');assert.equal(options.signal,signal);
  assert.equal(options.headers.Authorization,'Bearer synthetic-token');
  return {ok:true,status:200,json:async()=>({fields:{payload:{stringValue:JSON.stringify(fixture())}}})};
 };
 assert.deepEqual(await privateTrip.loadPrivateTrip({user,signal,fetchImpl}),validatePrivateTrip(fixture()));
 assert.equal(tokenCalls,1);assert.equal(fetchCalls,1);
});

test('blocks signed-out, unsafe UID/project and token failures without issuing requests',async()=>{
 let calls=0;const fetchImpl=async()=>{calls++;throw new Error('must not fetch');};
 const safe=code=>e=>e.code===code&&!e.message.includes('secret');
 await assert.rejects(privateTrip.loadPrivateTrip({fetchImpl}),safe('signed-out'));
 for(const uid of ['', '.', '..','a/b','a\\b','%2f','../owner','a\nuid','\ud800','a'.repeat(129)]){
  await assert.rejects(privateTrip.loadPrivateTrip({user:{uid,getIdToken(){throw new Error('secret');}},fetchImpl}),safe('invalid'));
 }
 const user={uid:'synthetic',getIdToken:async()=>{throw new Error('secret-token-error');}};
 await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl}),safe('network'));
 for(const token of ['',null,'secret\nheader'])await assert.rejects(privateTrip.loadPrivateTrip({user:{uid:'synthetic',getIdToken:async()=>token},fetchImpl}),safe('invalid'));
 await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl,projectId:'a/../../other'}),safe('invalid'));
 assert.equal(calls,0);
});

test('maps unavailable backend and malformed documents to safe Korean errors without fallback',async()=>{
 const user={uid:'synthetic',getIdToken:async()=>'synthetic-token'};
 const expect={404:['missing','비공개 여행 자료가 아직 준비되지 않았습니다.'],403:['forbidden','이 여행 자료에 접근할 권한이 없습니다.'],401:['signed-out','로그인이 필요합니다.'],500:['network','여행 자료를 불러오지 못했습니다. 다시 시도해 주세요.']};
 for(const [status,[code,message]] of Object.entries(expect)){
  await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl:async()=>({ok:false,status:Number(status),json(){throw new Error('secret body must not be read');}})}),e=>e.code===code&&e.message===message);
 }
 await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl:async()=>{throw new Error('secret-network-detail');}}),e=>e.code==='network'&&!e.message.includes('secret'));
 for(const document of [{},{fields:{}},{fields:{payload:{mapValue:{}}}},{fields:{payload:{stringValue:'secret-invalid-json'}}}]){
  await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl:async()=>({ok:true,status:200,json:async()=>document})}),e=>e.code==='invalid'&&!e.message.includes('secret'));
 }
 await assert.rejects(privateTrip.loadPrivateTrip({user,fetchImpl:async()=>({ok:true,status:200,json:async()=>{throw new Error('secret parser detail');}})}),e=>e.code==='invalid'&&!e.message.includes('secret'));
});

test('aborts before token and after every async boundary without leaking signal reasons',async()=>{
 const cancelled=e=>e.name==='AbortError'&&e.code==='aborted'&&e.message==='여행 자료 불러오기를 취소했습니다.';
 const a=new AbortController();a.abort('secret reason');let tokenCalls=0,fetchCalls=0;
 await assert.rejects(privateTrip.loadPrivateTrip({signal:a.signal,user:{uid:'synthetic',getIdToken(){tokenCalls++;return 'synthetic-token';}},fetchImpl(){fetchCalls++;}}),cancelled);
 assert.equal(tokenCalls,0);assert.equal(fetchCalls,0);
 for(const boundary of ['token','fetch','json'])for(const rejects of [false,true]){
  const c=new AbortController();let calls=0,bodyCalls=0;
  const boundaryValue=(at,value)=>{if(at===boundary){c.abort(new Error('secret reason'));if(rejects)throw new Error('secret boundary error');}return value;};
  await assert.rejects(privateTrip.loadPrivateTrip({signal:c.signal,user:{uid:'synthetic',getIdToken:async()=>boundaryValue('token','synthetic-token')},fetchImpl:async()=>{
   calls++;return boundaryValue('fetch',{ok:true,status:200,json:async()=>{bodyCalls++;return boundaryValue('json',{fields:{payload:{stringValue:JSON.stringify(fixture())}}});}});
  }}),cancelled);
  assert.equal(calls,boundary==='token'?0:1);assert.equal(bodyCalls,boundary==='json'?1:0);
 }
});

test('valid envelope preserves itinerary, unknown times, null coordinates and alternatives',()=>{
 const f=fixture();const {version,...data}=f;
 assert.deepEqual(validatePrivateTrip(JSON.stringify(f)),data);
 assert.deepEqual(validatePrivateTrip(f),data);
 f.PLACES=Object.values(f.PLACES);f.SOURCES={ref:f.SOURCES[0]};
 assert.deepEqual(validatePrivateTrip(f).PLACES,f.PLACES);
});
