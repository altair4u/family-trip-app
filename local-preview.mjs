// PRIVATE LOCAL PREVIEW ONLY: no authentication; never publish this entry or cache.
import {mountPrivateApp} from './app.js';
async function boot(){
 if(!['127.0.0.1','localhost','[::1]'].includes(location.hostname))throw Error('비공개 미리보기는 localhost에서만 열 수 있습니다.');
 const [data,core]=await Promise.all([import('./data.mjs'),import('./core.mjs')]);
 mountPrivateApp(data,core);
}
boot().catch(err=>{console.error(err);document.getElementById('itinerary').textContent='여행 데이터를 불러오지 못했습니다. 연결을 확인하고 다시 열어 주세요.';document.getElementById('notice').textContent='초기화 실패: '+err.message;});
