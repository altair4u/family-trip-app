// Dependency-free shared logic. Coordinates are approximate and never prove entry.
const validPoint = p => p && typeof p.lat === 'number' && Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 && typeof p.lon === 'number' && Number.isFinite(p.lon) && Math.abs(p.lon) <= 180;
export function nearbyPlaces(position,places,options={}) {
  return places.map(place=>({place,...arrivalStatus(position,place,options)})).filter(result=>result.arrived).sort((a,b)=>a.distance-b.distance);
}
export function arrivalStatus(position, place, options = {}) {
  const distance = distanceMeters(position, place);
  if (distance === null) return {arrived:false,distance:null,reason:'unknown'};
  const accuracy = position.accuracy;
  if (typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > (options.maxAccuracy ?? 100)) return {arrived:false,distance,reason:'inaccurate'};
  const now=options.now ?? Date.now();
  if (position.timestamp !== undefined && (!Number.isFinite(position.timestamp) || now-position.timestamp > 60000 || position.timestamp-now > 10000)) return {arrived:false,distance,reason:'stale'};
  const arrived = distance <= (options.radius ?? 150);
  return {arrived,distance,reason:arrived?'near':'far'};
}
function placeQuery(place) {
  if (!place || typeof place !== 'object') throw new TypeError('장소가 필요합니다.');
  const label = [place.localName || place.name, place.city].filter(Boolean).join(', ');
  if (label) return label;
  if (validPoint(place)) return `${place.lat},${place.lon}`;
  throw new TypeError('장소 이름이나 좌표가 필요합니다.');
}
function mapsUrl(action, params) {
  const url=new URL(`https://www.google.com/maps/${action}/`);
  url.searchParams.set('api','1');
  for (const [key,value] of Object.entries(params)) if (value !== null && value !== undefined) url.searchParams.set(key,value);
  if (url.href.length > 2048) throw new RangeError('지도 링크가 너무 깁니다. 구간별 길찾기를 이용하세요.');
  return url.href;
}
function checkMode(mode) {
  if (!['walking','driving','transit','bicycling'].includes(mode)) throw new TypeError('지원하지 않는 이동 방식입니다.');
  return mode;
}
export function mapsSearchUrl(place) { return mapsUrl('search',{query:placeQuery(place)}); }
export function mapsLegUrl(from,to,mode='walking') {
  return mapsUrl('dir',{origin:from?placeQuery(from):null,destination:placeQuery(to),travelmode:checkMode(mode)});
}
export function routeSegments(stops,maxWaypoints=3) {
  if (!Array.isArray(stops) || !Number.isInteger(maxWaypoints) || maxWaypoints<0 || maxWaypoints>3) throw new TypeError('경유지는 최대 3곳입니다.');
  if (!stops.length) return [];
  if (stops.length===1) return [stops.slice()];
  const segments=[];
  for (let i=0;i<stops.length-1;i+=maxWaypoints+1) segments.push(stops.slice(i,i+maxWaypoints+2));
  return segments;
}
export function mapsRouteUrl(places,mode='walking') {
  if (!Array.isArray(places) || !places.length || places.length>5) throw new TypeError('한 링크에 출발·도착 포함 최대 5곳을 지정하세요.');
  if (places.length===1) return mapsSearchUrl(places[0]);
  checkMode(mode);
  // Transit directions do not support intermediate waypoints.
  if (mode==='transit' && places.length>2) throw new TypeError('대중교통은 구간별 길찾기를 이용하세요.');
  return mapsUrl('dir',{origin:placeQuery(places[0]),destination:placeQuery(places.at(-1)),waypoints:places.length>2?places.slice(1,-1).map(placeQuery).join('|'):null,travelmode:mode});
}
export const BACKUP_MAX_BYTES=2_000_000;
export function checkBackupBytes(text) {
 if(new TextEncoder().encode(text).byteLength>BACKUP_MAX_BYTES)throw new RangeError('백업은 UTF-8 2,000,000바이트 이하여야 합니다.');
 return text;
}
const forbiddenKeys=new Set(['__proto__','prototype','constructor']);
function plainObject(o) { return o !== null && typeof o === 'object' && !Array.isArray(o) && (Object.getPrototypeOf(o)===Object.prototype || Object.getPrototypeOf(o)===null); }
function checkEntries(o) {
  if (!plainObject(o) || Object.keys(o).length>1000) throw new TypeError('백업 형식 또는 항목 수가 잘못되었습니다.');
  for (const key of Object.keys(o)) if (!key || key.length>120 || forbiddenKeys.has(key)) throw new TypeError('허용되지 않는 백업 항목입니다.');
}
function backupText(value,max=10000) {
  if (typeof value !== 'string' || value.length>max) throw new TypeError('백업 텍스트 길이 또는 형식이 잘못되었습니다.');
  return value;
}
export function validateBackup(data) {
  if (!plainObject(data) || data.version!==1) throw new TypeError('지원하지 않는 백업 버전입니다.');
  checkEntries(data.missions);checkEntries(data.notes);
  const result={version:1,missions:{},notes:{}};
  for (const [id,value] of Object.entries(data.missions)) {
    if (!plainObject(value) || typeof value.completed !== 'boolean') throw new TypeError('미션 기록이 잘못되었습니다.');
    result.missions[id]={completed:value.completed};
    if (value.note !== undefined) result.missions[id].note=backupText(value.note);
    if (value.completedAt !== undefined) {
      const at=backupText(value.completedAt,50);
      if (!Number.isFinite(Date.parse(at))) throw new TypeError('완료 날짜가 잘못되었습니다.');
      result.missions[id].completedAt=at;
    }
  }
  for (const [id,text] of Object.entries(data.notes)) result.notes[id]=backupText(text);
  checkBackupBytes(JSON.stringify(result));
  return result;
}
export function serializeBackup(data) { return JSON.stringify(validateBackup(data)); }
export function parseBackup(text) { return validateBackup(JSON.parse(checkBackupBytes(text))); }
export function dateAtZone(now=new Date(),zone='Europe/Rome') {
  const date=now instanceof Date?now:new Date(now);
  if (!Number.isFinite(date.getTime())) throw new TypeError('날짜가 잘못되었습니다.');
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const get=type=>parts.find(p=>p.type===type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function chooseDay(days,now=new Date()) {
  if (!Array.isArray(days) || !days.length) return null;
  const dates=days.map(d=>d.date).sort();
  const today=dateAtZone(now,'Europe/Rome');
  return dates.find(d=>d>=today) || dates.at(-1);
}
export function summarizeProgress(missions,total) {
  const count=Number.isInteger(total)&&total>0?total:0;
  const completed=Math.min(count,Object.values(missions || {}).filter(m=>m && m.completed===true).length);
  return {completed,total:count,percent:count?Math.round(completed/count*100):0};
}
export function distanceMeters(a,b) {
  if (!validPoint(a) || !validPoint(b)) return null;
  const rad = x => x * Math.PI / 180;
  const dlat = rad(b.lat-a.lat), dlon = rad(b.lon-a.lon);
  const h = Math.sin(dlat/2)**2 + Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlon/2)**2;
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0,1-h))));
}
