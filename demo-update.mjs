// An early update removes obsolete app-shell caches, not user journals or photo databases.
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  reg.waiting?.postMessage({type:'SKIP_WAITING'});
 }).catch(()=>{const status=document.getElementById('auth-status');if(status&&!navigator.onLine)status.textContent='Google 로그인은 온라인 연결이 필요합니다.';});
}
