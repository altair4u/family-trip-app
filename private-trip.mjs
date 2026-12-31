// Private data is read on demand only; never persist or cache it here.
const MAX_BYTES=700000;
const MESSAGES={
 invalid:'비공개 여행 자료를 확인할 수 없습니다.',
 'signed-out':'로그인이 필요합니다.',
 missing:'비공개 여행 자료가 아직 준비되지 않았습니다.',
 forbidden:'이 여행 자료에 접근할 권한이 없습니다.',
 network:'여행 자료를 불러오지 못했습니다. 다시 시도해 주세요.',
 aborted:'여행 자료 불러오기를 취소했습니다.'
};
function failure(code){return Object.assign(new Error(MESSAGES[code]),{code});}
function check(ok){if(!ok)throw failure('invalid');}
function record(v){check(v!==null&&typeof v==='object'&&!Array.isArray(v));}
function safeUrl(v){
 check(typeof v==='string'&&v.length<=2048&&!/[\s\u0000-\u001f\u007f]/u.test(v));
 const u=new URL(v);check(u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password);
}
function inspect(v,depth=0,seen=new Set()){
 check(depth<=16);
 if(v===null||typeof v==='boolean')return;
 if(typeof v==='string'){check(v.length<=12000);return;}
 if(typeof v==='number'){check(Number.isFinite(v));return;}
 check(typeof v==='object'&&!seen.has(v));seen.add(v);
 check(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
 const keys=Reflect.ownKeys(v);check(keys.length<=2000);
 for(const key of keys){
  check(typeof key==='string'&&key.length<=128&&!['__proto__','constructor','prototype'].includes(key));
  if(Array.isArray(v)&&key==='length')continue;
  const d=Object.getOwnPropertyDescriptor(v,key);check(d.enumerable&&'value' in d);
  inspect(d.value,depth+1,seen);
  if(/(?:url|uri|href)$/i.test(key))safeUrl(d.value);
 }
 seen.delete(v);
}
function text(v,max=500){check(typeof v==='string'&&v.length<=max);}
function requiredText(v,max=500){text(v,max);check(v.trim().length>0);}
function list(v,max=100){check(Array.isArray(v)&&v.length<=max);return v;}
function texts(v,max=100){for(const s of list(v,max))text(s,12000);}
function id(v){requiredText(v,128);check(/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(v));}
function date(v){
 check(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v));
 const d=new Date(`${v}T00:00:00Z`);check(Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v);
}
function time(v){
 if(v===null)return;
 text(v,100);
 // Unknown/descriptive times are retained, never guessed. Clock-like values must be valid.
 for(const clock of v.match(/\d+:\d+/g)||[])check(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock));
}
function optionalTexts(v,keys,max=12000){for(const k of keys)if(k in v)text(v[k],max);}
function collection(v){
 if(!Array.isArray(v))record(v);
 const entries=Array.isArray(v)?v.map(p=>[p?.id,p]):Object.entries(v);
 check(entries.length<=1000);
 const ids=new Set();
 for(const [key,item] of entries){record(item);id(item.id);check(key===item.id&&!ids.has(item.id));ids.add(item.id);}
 return {items:entries.map(([,item])=>item),ids};
}
function schema({TRIP:t,DAYS:days,PLACES:places,SOURCES:sources}){
 record(t);requiredText(t.travelers);date(t.startDate);date(t.endDate);check(t.startDate<=t.endDate);
 if('title' in t)requiredText(t.title);
 optionalTexts(t,['planningNotice']);
 if('arrivalRadiusMeters' in t)check(typeof t.arrivalRadiusMeters==='number'&&t.arrivalRadiusMeters>0&&t.arrivalRadiusMeters<=10000);
 const p=collection(places),s=collection(sources);check(p.items.length>0);
 const ref=(v,ids)=>{id(v);check(ids.has(v));};
 for(const source of s.items){requiredText(source.title);safeUrl(source.url);}
 for(const place of p.items){
  check(place.id.length<=120&&!['__proto__','prototype','constructor'].includes(place.id));
  requiredText(place.name);optionalTexts(place,['localName','city','kind'],500);
  optionalTexts(place,['history','meaning','kidQuestion','mission','safety','coordinateNote']);
  check((place.lat===null&&place.lon===null)||(typeof place.lat==='number'&&typeof place.lon==='number'&&Math.abs(place.lat)<=90&&Math.abs(place.lon)<=180));
  const refs=list(place.sourceIds);check(new Set(refs).size===refs.length);for(const r of refs)ref(r,s.ids);
  if('openingHours' in place){record(place.openingHours);optionalTexts(place.openingHours,['status','schedule','lastAdmission','closures']);if('checkedOn' in place.openingHours)date(place.openingHours.checkedOn);}
 }
 // Resolve source references even in bounded optional metadata.
 function sourceRefs(v){if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(k==='sourceId')ref(x,s.ids);else sourceRefs(x);}}
 sourceRefs(t);sourceRefs(places);
 for(const h of list(t.hotels)){
  record(h);ref(h.placeId,p.ids);requiredText(h.name);date(h.checkIn);date(h.checkOut);check(h.checkIn<h.checkOut);
  check(Number.isInteger(h.nights)&&h.nights>0&&h.nights<=366);
 }
 for(const f of list(t.flights)){
  record(f);date(f.date);requiredText(f.to);if('from' in f)text(f.from);
  for(const k of ['departureTime','arrivalTime'])if(k in f)time(f[k]);
  if('arrivalDate' in f&&f.arrivalDate!==null)date(f.arrivalDate);
  optionalTexts(f,['note']);
 }
 if('bookings' in t)for(const b of list(t.bookings)){record(b);requiredText(b.label);requiredText(b.status);}
 if('packing' in t)texts(t.packing);
 list(days,366);check(days.length>0);let previous='';
 for(const d of days){
  record(d);date(d.date);check(d.date>previous&&d.date>=t.startDate&&d.date<=t.endDate);previous=d.date;
  requiredText(d.city);requiredText(d.title);text(d.summary,12000);
  if('hotelId' in d&&d.hotelId!==null&&d.hotelId!=='')ref(d.hotelId,p.ids);
  if('notes' in d)texts(d.notes);
  const visited=new Set();for(const stop of list(d.stops)){
   record(stop);ref(stop.placeId,p.ids);check(!visited.has(stop.placeId));visited.add(stop.placeId);
   time(stop.time);check(['walk','transit','flight','transfer','train','driver','boat','drive','bus','taxi'].includes(stop.mode));
   optionalTexts(stop,['note']);
  }
 }
 check(days[0].date===t.startDate&&days.at(-1).date===t.endDate);
}
export function validatePrivateTrip(payload){
 try{
  if(typeof payload==='string')check(new TextEncoder().encode(payload).length<=MAX_BYTES);
  const value=typeof payload==='string'?JSON.parse(payload):payload;
  inspect(value);record(value);check(value.version===1);
  check(new TextEncoder().encode(JSON.stringify(value)).length<=MAX_BYTES);
  schema(value);
  const {TRIP,DAYS,PLACES,SOURCES}=value;
  return {TRIP,DAYS,PLACES,SOURCES};
 }catch{throw failure('invalid');}
}

function abortIfNeeded(signal){
 if(signal?.aborted)throw Object.assign(failure('aborted'),{name:'AbortError'});
}
export async function loadPrivateTrip({user,signal,fetchImpl=globalThis.fetch,projectId='family-trip-ff1e3'}={}){
 abortIfNeeded(signal);
 if(!user||typeof user.getIdToken!=='function')throw failure('signed-out');
 const uid=user.uid;
 check(typeof uid==='string'&&uid.length>0&&uid.length<=128&&!/[\\/%.\u0000-\u001f\u007f]/u.test(uid)&&uid.trim()===uid);
 let encodedUid;
 try{encodedUid=encodeURIComponent(uid);}catch{throw failure('invalid');}
 check(typeof projectId==='string'&&/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId));
 check(typeof fetchImpl==='function');
 let token;
 try{token=await user.getIdToken();}catch{abortIfNeeded(signal);throw failure('network');}
 abortIfNeeded(signal);
 check(typeof token==='string'&&token.length>0&&token.length<=16384&&!/\s/u.test(token));
 const url=`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodedUid}/trips/family-2027`;
 let response;
 try{
  response=await fetchImpl(url,{method:'GET',cache:'no-store',credentials:'omit',signal,headers:{Authorization:`Bearer ${token}`}});
 }catch{
  abortIfNeeded(signal);
  throw failure('network');
 }abortIfNeeded(signal);
 if(!response?.ok)throw failure(response?.status===404?'missing':response?.status===403?'forbidden':response?.status===401?'signed-out':'network');
 let document;
 try{document=await response.json();}catch{abortIfNeeded(signal);throw failure('invalid');}
 abortIfNeeded(signal);
 const payload=document?.fields?.payload?.stringValue;check(typeof payload==='string');
 return validatePrivateTrip(payload);
}