const $ = id => document.getElementById(id);
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function itineraryTimeLabel(time){
 const value=typeof time==='string'&&time.trim()?time:'미정';
 return `<p class="stop-time"><span>현지 시간</span> <strong>${escapeHTML(value)}</strong></p>`;
}
export function legMode(mode='walking'){if(/boat|cruise|유람선|선박/i.test(mode))return 'boat';if(/flight|항공|비행/i.test(mode))return 'flight';if(/transit|train|rail|metro|bus|지하철|버스|기차|열차|철도/i.test(mode))return 'transit'; if(/driv|transfer|taxi|car|택시|차량|자동차/i.test(mode))return 'driving'; if(/bicycl|자전거/i.test(mode))return 'bicycling';return 'walking';}
const plannedModes=new Map(Object.entries({walk:'도보',train:'기차',flight:'항공',driver:'전용 차량',transfer:'차량 이동',transit:'대중교통',boat:'유람선'}));
export function itineraryTransportLabel(mode){return `<p class="planned-transport">원래 계획: ${plannedModes.get(mode)??'미정'}</p>`;}
export function itineraryTransportRecommendation(previous,stop){
 if(previous||stop?.placeId!=='versailles'||stop.mode!=='transit')return '';
 return `<aside class="transport-recommendation"><strong>선택 추천 · 베르사유 궁전 공식 안내</strong><ul><li>RER C → Versailles Château–Rive Gauche역 → 궁전까지 도보 약 10분</li><li>대안: 지하철 9호선 종점 Pont de Sèvres에서 171번 버스 → 베르사유 궁전</li></ul><p>기존 일정은 그대로입니다. 방문 전 운행·공사 정보를 다시 확인하세요.</p><a class="external" href="https://en.chateauversailles.fr/plan-your-visit/practical-information" target="_blank" rel="noopener noreferrer">베르사유 궁전 공식 교통 안내 ↗</a></aside>`;
}
export function navigationKind(place){return Number.isFinite(place?.lat)&&Number.isFinite(place?.lon)?'directions':place?.kind==='hotel'?'search':'unconfirmed';}
export function arrivalEligible(place){return place?.id!=='seine'&&place?.arrivalAllowed!==false&&navigationKind(place)==='directions';}
export function plannedProgress(missions,days){const ids=new Set(days.flatMap(d=>d.stops.map(s=>s.placeId)));const total=ids.size,completed=[...ids].filter(id=>missions[id]?.completed===true).length;return {completed,total,percent:total?Math.round(completed/total*100):0};}
export function allowsPhoto(place){return place?.id!=='sistine' && place?.photoAllowed!==false;}
// Advisory synchronous snapshot check, not an atomic cross-process transaction.
export function saveJournal(storage,payload,expectedRaw){const raw=JSON.stringify(payload);if(expectedRaw===undefined||storage.getItem('family-trip-v1')!==expectedRaw)throw Error('저장 충돌: 다른 탭의 기록을 덮어쓰지 않습니다. 작성 중인 메모를 복사한 뒤 새로고침해 주세요.');storage.setItem('family-trip-v1',raw);return raw;}
export function plotPoints(places){const p=places.map((p,i)=>({...p,index:i+1})).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));if(!p.length)return [];const xs=p.map(p=>p.lon),ys=p.map(p=>p.lat),minX=Math.min(...xs),minY=Math.min(...ys),dx=Math.max(...xs)-minX,dy=Math.max(...ys)-minY;return p.map(p=>({...p,x:40+(p.lon-minX)/(dx||1)*520,y:180-(p.lat-minY)/(dy||1)*140}));}
export function handlePageHide(event,stopGPS,urls,revoke=url=>URL.revokeObjectURL(url)){stopGPS();if(!event.persisted)urls.forEach(revoke);}
// Synchronous mount only; the caller owns authorization and data loading.
// Returned clear cancels async work and clears rendered private content.
// Do not connect this legacy local UI to authenticated sessions yet.
export function mountPrivateApp({TRIP,DAYS,PLACES,SOURCES},core,{signal:parentSignal}={}){
 if(parentSignal?.aborted)throw new DOMException('Private mount ended','AbortError');
 const controller=new AbortController(),signal=controller.signal;
 const clear=()=>{parentSignal?.removeEventListener('abort',clear);controller.abort();};
 try {
 parentSignal?.addEventListener('abort',clear,{once:true});
 function bindNavigation(id,key,callback,owner=signal){
  bindOwned($(id),key,callback,owner);
 }
 function bindOwned(node,key,callback,owner){
  const handler=event=>{if(!owner.aborted)return callback(event);};
  node[key]=handler;
  owner.addEventListener('abort',()=>{if(node[key]===handler)node[key]=null;},{once:true});
 }
 const {arrivalStatus,nearbyPlaces,validateBackup,serializeBackup,parseBackup,BACKUP_MAX_BYTES,mapsSearchUrl,mapsLegUrl,mapsRouteUrl,routeSegments,chooseDay,summarizeProgress}=core;
 const places=Array.isArray(PLACES)?Object.fromEntries(PLACES.map(p=>[p.id,p])):PLACES;
 const sources=Array.isArray(SOURCES)?SOURCES:Object.values(SOURCES);
 const e=escapeHTML;let journal={version:1,missions:{},notes:{}},storageReady=true,selected=chooseDay(DAYS),watch=null,position=null,active=null,dbPromise=null,urls=[];
 signal.addEventListener('abort',()=>{
  urls.splice(0).forEach(url=>URL.revokeObjectURL(url));
  const dialog=$('place-dialog');if(dialog?.open)dialog.close();
  for(const id of ['trip-reference','sources','day-selector','progress','day-summary','route-plot','itinerary','place-detail','photo-grid','gps-status','gps-quick-status','gps-hint','notice']){
   const node=$(id);if(node)node.innerHTML='';
  }
  const note=$('day-note');if(note)note.value='';
 },{once:true});
 const notice=t=>{if(signal?.aborted)return;$('notice').textContent=t;};
 let snapshot;
 try{snapshot=localStorage.getItem('family-trip-v1');if(snapshot)journal=validateBackup(JSON.parse(snapshot));}catch(err){storageReady=false;notice('저장 기록을 읽을 수 없습니다. 기존 데이터를 덮어쓰지 않습니다. 백업을 확인하거나 유효한 백업을 불러오세요.');}
 window.addEventListener('storage',ev=>{if(ev.storageArea===localStorage&&(ev.key==='family-trip-v1'||ev.key===null)){snapshot=undefined;notice('저장 충돌: 다른 탭에서 기록이 변경되었습니다. 작성 중인 메모를 복사한 뒤 새로고침해 주세요.');}},{signal});
 function persist(next,recovery=false){if(!storageReady&&!recovery)throw Error('기존 저장 기록 확인이 필요합니다.');serializeBackup(next);snapshot=saveJournal(localStorage,next,snapshot);journal=next;storageReady=true;}
 function report(err){if(signal?.aborted)return;console.warn(err);notice('완료되지 않았습니다: '+(err?.message||'기기 저장 공간 또는 권한을 확인하세요.'));}
 function link(url,label){try{const u=new URL(url);if(u.protocol!=='https:')return '';return `<a class="external" href="${e(u.href)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`;}catch{return '';}}
 function navigation(from,to,rawMode){
  const mode=legMode(rawMode),kind=navigationKind(to);
  if(mode==='boat')return '<span>유람선 · 운영사와 선착장 확인 후 이동</span>';
  if(kind==='unconfirmed')return '<span>주소 미확인 · 장소를 정한 뒤 지도에서 확인하세요.</span>';
  if(kind==='search')return link(mapsSearchUrl(to),'숙소 검색 · 예약 확인서 주소와 대조 필요');
  if(mode==='flight')return link(mapsSearchUrl(to),'항공 이동 · 도착 공항 지도');
  const origin=navigationKind(from)==='directions'?from:null;
  const label={walking:'도보',driving:'차량',transit:'대중교통',bicycling:'자전거'}[mode];
  return link(mapsLegUrl(origin,to,mode),`${origin?'이전 장소':'현재 위치'}에서 길찾기 · ${label}`);
 }
 function refs(ids){return sources.filter(s=>ids?.includes(s.id)).map(s=>`<li>${link(s.url,s.title)}</li>`).join('');}
 $('trip-reference').innerHTML=`<p>${e(TRIP.travelers)}</p><p>${e(TRIP.startDate)} — ${e(TRIP.endDate)} · 현지 시각 기준</p><h3>숙소</h3><ul>${(TRIP.hotels||[]).map(h=>`<li><strong>${e(h.name)}</strong><br>${e(h.checkIn)} → ${e(h.checkOut)} · ${e(h.nights)}박</li>`).join('')}</ul><h3>항공</h3><ul>${(TRIP.flights||[]).map(f=>`<li><strong>${e(f.date)} · ${e(f.from||'출발지 확인')} → ${e(f.to)}</strong><br>${e(f.departureTime||'출발 시각 확인')}${f.arrivalTime?' → '+e(f.arrivalTime):''}${f.note?'<br>'+e(f.note):''}</li>`).join('')}</ul><h3>예약 메모</h3><ul>${(TRIP.bookings||[]).map(b=>`<li>${e(b.label)} — ${e(b.status)}</li>`).join('')}</ul><h3>출발 전 준비</h3><ul>${(TRIP.packing||[]).map(t=>`<li>${e(t)}</li>`).join('')}</ul><p>${e(TRIP.planningNotice||'운영과 예약 상태는 방문 전 공식 안내로 다시 확인하세요.')}</p>`;
 $('sources').innerHTML=sources.map(s=>`<li>${link(s.url,s.title)}</li>`).join('');
 $('day-selector').innerHTML=DAYS.map((d,i)=>`<option value="${e(d.date)}">${String(i+1).padStart(2,'0')} · ${e(d.date.slice(5))} · ${e(d.city)}</option>`).join('');
 if(!DAYS.some(d=>d.date===selected))selected=DAYS[0].date;$('day-selector').value=selected;
 function progress(){const p=plannedProgress(journal.missions,DAYS);$('progress').innerHTML=`<span>발견의 발자국</span><strong>${p.completed} / ${p.total}</strong><progress value="${p.completed}" max="${p.total||1}" aria-label="직접 완료한 미션"></progress><small>미션 완료는 가족이 직접 기록합니다.</small>`;}
 function render(){const day=DAYS.find(d=>d.date===selected);const stops=day.stops.filter(s=>places[s.placeId]);const pts=plotPoints(stops.map(s=>places[s.placeId]));
 $('day-summary').innerHTML=`<p class="eyebrow">DAY ${DAYS.indexOf(day)+1} / ${e(day.city)}</p><h2 class="day-title">${e(day.title)}</h2><p>${e(day.summary)}</p>${(day.notes||[]).map(n=>`<p class="day-note">${e(n)}</p>`).join('')}`;
 $('route-plot').innerHTML=pts.length?`<svg viewBox="0 0 600 220" role="img" aria-label="장소의 상대 위치 개념도"><path d="${pts.map((p,i)=>`${i?'L':'M'}${p.x},${p.y}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 7"/>${pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="17" fill="#214e40"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" fill="white" font-size="14">${p.index}</text><title>${e(p.name)}</title>`).join('')}</svg>`:'<p>확인된 좌표가 없는 장소는 표시하지 않습니다.</p>';
 $('itinerary').innerHTML=stops.map((s,i)=>{const p=places[s.placeId],prev=i?places[stops[i-1].placeId]:null;return `<article class="stop"><div class="stop-number">${String(i+1).padStart(2,'0')}</div><div class="stop-body">${itineraryTimeLabel(s.time)}<p class="eyebrow">${e(p.kind||'탐험')}</p><h3><button class="place-open" data-place="${e(p.id)}">${e(p.name)} <span aria-hidden="true">↗</span></button></h3><p class="local-name">${e(p.localName)}</p><p>${e(s.note)}</p><div class="stop-actions"><button data-place="${e(p.id)}">이야기와 미션</button><span class="badge">${journal.missions[p.id]?.completed?'✓ 직접 완료':'아직 발견 중'}</span></div><div class="leg">${itineraryTransportLabel(s.mode)}${navigation(prev,p,s.mode)}<small>Google Maps에서 실시간 경로·운행 확인</small>${itineraryTransportRecommendation(prev,s)}</div></div></article>`;}).join('');
 // A combined route is only offered for homogeneous modes; mixed days keep per-leg links.
 const modes=new Set(stops.map(s=>legMode(s.mode)));if(modes.size===1&&!modes.has('transit')&&!modes.has('flight')&&!modes.has('boat')&&stops.every(s=>navigationKind(places[s.placeId])==='directions')&&stops.length>1){const chunks=routeSegments(stops.map(s=>places[s.placeId]));$('itinerary').insertAdjacentHTML('beforeend',`<div class="route-links">${chunks.map((c,i)=>link(mapsRouteUrl(c,[...modes][0]),`구간 ${i+1} 지도 열기`)).join(' ')}</div>`);}
 $('day-note').value=journal.notes['day:'+selected]||'';progress();updateGPS();}
 let detailController;
 signal.addEventListener('abort',()=>detailController?.abort(),{once:true});
 function detail(id){detailController?.abort();detailController=new AbortController();const owner=detailController.signal;active=id;const p=places[id];$('place-detail').innerHTML=`<p class="eyebrow">${e(p.city)} · ${e(p.kind)}</p><h2 id="place-title">${e(p.name)}</h2><p class="local-name">${e(p.localName)}</p><h3>이곳의 이야기</h3><p>${e(p.history)}</p><h3>왜 특별할까요?</h3><p>${e(p.meaning)}</p><div class="mission"><h3>오늘의 탐험 미션</h3><p>${e(p.mission)}</p><p><strong>함께 생각하기</strong> ${e(p.kidQuestion)}</p><label class="check"><input id="mission-check" type="checkbox" ${journal.missions[id]?.completed?'checked':''}> 우리 가족이 직접 완료했어요</label><small>직접 기록 · GPS 도착이나 사진 검증을 의미하지 않습니다.</small></div><h3>탐험 메모</h3><textarea id="place-note" maxlength="2000" rows="3" aria-label="장소 메모">${e(journal.notes[id]||'')}</textarea><button id="save-note">메모 저장</button>${allowsPhoto(p)?'<label class="file-button">이 장소의 사진 남기기<input id="photo-input" type="file" accept="image/*" capture="environment"></label>':'<p class="photo-restriction">촬영 금지 장소입니다. 사진 대신 관찰한 내용을 메모해 주세요.</p>'}<p id="detail-arrival" role="status"></p><h3>안전하게 둘러보기</h3><p>${e(p.safety)}</p>${p.coordinateNote?`<p>${e(p.coordinateNote)}</p>`:''}${navigationKind(p)==='unconfirmed'?'<p>아직 정확한 장소를 정하지 않았습니다.</p>':link(mapsSearchUrl(p),'지도에서 장소 확인')}<h3>더 읽기 · 출처</h3><ul>${refs(p.sourceIds)}</ul>`;
 bindNavigation('mission-check','onchange',ev=>{const checked=ev.target.checked;try{const missions={...journal.missions,[id]:{completed:checked,...(checked?{completedAt:new Date().toISOString()}:{})}};persist({...journal,missions});render();notice('직접 기록한 미션을 저장했습니다.');}catch(err){ev.target.checked=!checked;report(err);}},owner);
 bindNavigation('save-note','onclick',()=>{try{persist({...journal,notes:{...journal.notes,[id]:$('place-note').value}});notice('메모를 저장했습니다.');}catch(err){report(err);}},owner);
 if($('photo-input'))bindNavigation('photo-input','onchange',ev=>addPhoto(ev.target.files[0],id).catch(report),owner);updateGPS();if(!$('place-dialog').open)$('place-dialog').showModal();}
 bindNavigation('save-day-note','onclick',()=>{try{persist({...journal,notes:{...journal.notes,['day:'+selected]:$('day-note').value}});notice('오늘 메모를 이 기기에 저장했습니다.');}catch(err){report(err);}});
 bindNavigation('itinerary','onclick',ev=>{const b=ev.target.closest('[data-place]');if(b)detail(b.dataset.place);});bindNavigation('close-dialog','onclick',()=>$('place-dialog').close());bindNavigation('day-selector','onchange',ev=>{selected=ev.target.value;render();});
 function stopGPS(message='위치 확인을 중지했습니다. 좌표는 저장되지 않았습니다.'){const previous=watch;watch=null;position=null;if(previous?.id!=null)previous.geo.clearWatch(previous.id);if(signal?.aborted)return;$('gps-start').disabled=false;$('gps-stop').disabled=true;$('gps-status').textContent=message;updateGPS();}
 signal?.addEventListener('abort',()=>stopGPS(),{once:true});
 function updateGPS(){
  const day=DAYS.find(d=>d.date===selected);
  $('gps-quick').textContent=watch===null?'근처 미션 찾기':'위치 확인 중지';
  const candidates=[...new Set(day.stops.map(s=>s.placeId))].map(id=>places[id]).filter(p=>p&&arrivalEligible(p)&&!journal.missions[p.id]?.completed);
  const nearby=position?nearbyPlaces(position,candidates):[];
  const hint=$('arrival-hint');hint.hidden=!nearby.length;
  hint.innerHTML=nearby.length?nearby.slice(0,2).map(({place:p,distance})=>`<strong>${e(p.name)} 근처예요 · 약 ${distance}m</strong><p>${e(p.mission)}</p><button data-arrival-place="${e(p.id)}">미션 열기</button><small>근처라는 뜻이며 실제 입장 확인은 아닙니다. 안전한 곳에 멈춰 확인하세요.</small>`).join(''):'';
  $('gps-quick-status').textContent=position?`화면에서 확인 중 · 오차 약 ${Math.round(position.accuracy)}m`:'위치 사용 안 함 · 이 화면에서만 확인';
  if(!active||!$('detail-arrival'))return;if(!position){$('detail-arrival').textContent='GPS 확인 안 함 · 직접 미션 체크 가능';return;}if(!arrivalEligible(places[active])){$('detail-arrival').textContent='입구·좌표 미확인 · GPS 도착 안내 대상이 아닙니다.';return;}const result=arrivalStatus(position,places[active]);$('detail-arrival').textContent=position.accuracy>100?'위치 오차가 큽니다. 도착을 판정하지 않아요. 직접 기록해 주세요.':result.arrived?'GPS상 근처입니다. 안전한 장소에서 직접 미션을 기록하세요.':`도착 확인 전 · ${Number.isFinite(result.distance)?Math.round(result.distance)+'m · ':''}GPS는 참고용입니다.`;}
 bindNavigation('gps-start','onclick',()=>{if(watch!==null)return;const geo=navigator.geolocation;if(!geo){notice('이 기기에서는 위치를 지원하지 않습니다. 직접 체크해 주세요.');return;}const current={geo,id:null};watch=current;try{$('gps-start').disabled=true;$('gps-stop').disabled=false;const id=geo.watchPosition(p=>{if(watch!==current||signal.aborted)return;position={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,timestamp:p.timestamp};$('gps-status').textContent=position.accuracy>100?`오차 약 ${Math.round(position.accuracy)}m · 도착 판정 보류`:`화면에서 확인 중 · 오차 약 ${Math.round(position.accuracy)}m`;updateGPS();},err=>{if(watch!==current||signal.aborted)return;stopGPS(err.code===1?'위치 권한이 거부되었습니다. 직접 체크할 수 있어요.':'위치를 확인할 수 없습니다. 직접 체크해 주세요.');},{enableHighAccuracy:true,timeout:15000,maximumAge:10000});if(watch===current){current.id=id;updateGPS();}else geo.clearWatch(id);}catch(err){if(watch===current){stopGPS();report(err);}}});
 bindNavigation('arrival-hint','onclick',ev=>{const b=ev.target.closest('[data-arrival-place]');if(b)detail(b.dataset.arrivalPlace);});bindNavigation('gps-quick','onclick',()=>{if(watch!==null){stopGPS();notice('위치 확인을 중지했습니다.');}else $('gps-start').click();});bindNavigation('gps-stop','onclick',()=>stopGPS());document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGPS('화면이 숨겨져 위치 확인을 중지했습니다.');},{signal});window.addEventListener('pagehide',ev=>handlePageHide(ev,stopGPS,urls),{signal});
 function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('family-trip-photos',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('다른 탭을 닫은 후 사진을 다시 열어 주세요.'));});return dbPromise;}
 async function photoStore(mode,action){const d=await db();if(signal?.aborted)throw new DOMException('Private mount ended','AbortError');return new Promise((resolve,reject)=>{const tx=d.transaction('photos',mode);const req=action(tx.objectStore('photos'));let result;req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>signal?.aborted?reject(new DOMException('Private mount ended','AbortError')):resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('사진 저장이 취소되었습니다.'));});}
 async function addPhoto(file,placeId){if(!file)return;if(!file.type.startsWith('image/')||file.size>30*1024*1024)throw Error('30MB 이하 이미지 파일을 선택해 주세요.');notice('사진을 줄여 기기에 저장하는 중…');let image;try{image=await createImageBitmap(file,{imageOrientation:'from-image'});const scale=Math.min(1,1600/Math.max(image.width,image.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('사진 변환 실패')),'image/jpeg',0.82));await photoStore('readwrite',store=>store.put({id:crypto.randomUUID(),placeId,createdAt:new Date().toISOString(),blob}));await album();notice('사진을 이 기기에 저장했습니다. 원본도 별도로 보관해 주세요.');}finally{image?.close();}}
 function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 let albumController;
 signal.addEventListener('abort',()=>albumController?.abort(),{once:true});
 async function album(){const photos=await photoStore('readonly',s=>s.getAll());
  // Transaction completion and this continuation can straddle cancellation.
  if(signal?.aborted)throw new DOMException('Private mount ended','AbortError');
  albumController?.abort();albumController=new AbortController();const owner=albumController.signal;
  urls.forEach(URL.revokeObjectURL);urls=[];$('photo-grid').replaceChildren();if(!photos.length){$('photo-grid').innerHTML='<div class="empty-album">아직 빈 페이지예요.<br>장소의 이야기에서 사진을 남겨 보세요.</div>';return;}photos.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).forEach(p=>{const url=URL.createObjectURL(p.blob);urls.push(url);const card=document.createElement('article');card.className='photo-card';card.innerHTML=`<img src="${url}" alt="${e(places[p.placeId]?.name||'여행')} 가족 사진" loading="lazy"><h3>${e(places[p.placeId]?.name||p.placeId)}</h3><small>${e(p.createdAt.slice(0,10))}</small><div class="photo-actions"><button data-action="download">사진 저장</button><button data-action="share">공유</button><button data-action="delete">삭제</button></div>`;bindOwned(card,'onclick',async ev=>{const action=ev.target.dataset.action;try{if(action==='download')download(p.blob,`trip-${p.placeId}-${p.id}.jpg`);if(action==='share'){const file=new File([p.blob],`trip-${p.id}.jpg`,{type:'image/jpeg'});if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:places[p.placeId]?.name||'여행 사진'});else {download(p.blob,file.name);notice('파일 공유 미지원: 사진 다운로드를 시작했습니다.');}}if(action==='delete'&&confirm('이 기기의 사진을 삭제할까요?')){await photoStore('readwrite',s=>s.delete(p.id));await album();notice('사진을 삭제했습니다.');}}catch(err){if(err.name!=='AbortError')report(err);}},owner);$('photo-grid').append(card);});}
 bindNavigation('export-backup','onclick',()=>{try{if(!storageReady)throw Error('저장 기록을 읽지 못해 빈 백업으로 덮어쓰지 않습니다.');download(new Blob([serializeBackup(journal)],{type:'application/json'}),'family-trip-backup.json');notice('미션·메모 백업 다운로드를 시작했습니다. 사진은 앨범에서 별도 저장하세요.');}catch(err){report(err);}});
 bindNavigation('import-backup','onchange',async ev=>{try{const file=ev.target.files[0];if(!file)return;if(file.size>BACKUP_MAX_BYTES)throw Error('백업은 UTF-8 2,000,000바이트 이하여야 합니다.');const text=await file.text();if(signal?.aborted)return;const clean=parseBackup(text);if(!confirm('현재 미션·메모를 백업 내용으로 바꿀까요? 사진은 유지됩니다.'))return;if(signal?.aborted)return;persist(clean,true);render();if(active&&$('place-dialog').open)detail(active);notice('검증된 미션·메모를 불러왔습니다.');}catch(err){report(err);}finally{if(!signal?.aborted)ev.target.value='';}});
 function network(){$('network').textContent=navigator.onLine?'온라인 · 지도는 외부에서 열림':'오프라인 · 저장된 수첩 사용 중';}window.addEventListener('online',network,{signal});window.addEventListener('offline',network,{signal});network();render();album().catch(err=>{if(signal?.aborted)return;$('photo-grid').textContent='사진 보관함을 열 수 없습니다. 브라우저 저장 권한을 확인해 주세요.';console.warn(err);});
 if('serviceWorker' in navigator&&!signal?.aborted){navigator.serviceWorker.register('./sw.js').then(reg=>{if(signal?.aborted)return;const offer=()=>{if(signal?.aborted||!reg.waiting)return;$('update-app').hidden=false;$('update-app').onclick=()=>{if(!signal?.aborted)reg.waiting?.postMessage({type:'SKIP_WAITING'});};};offer();reg.addEventListener('updatefound',()=>{if(!signal?.aborted)reg.installing?.addEventListener('statechange',offer,{signal});},{signal});let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!signal?.aborted&&!refreshing){refreshing=true;location.reload();}},{signal});}).catch(()=>notice('오프라인 설치를 완료하지 못했습니다. 온라인에서 다시 열어 주세요.'));}
 return clear;
 } catch (error) {
  clear();
  throw error;
 }
}
