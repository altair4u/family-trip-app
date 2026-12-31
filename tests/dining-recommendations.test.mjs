import test from 'node:test';
import assert from 'node:assert/strict';
import * as app from '../app.js';

test('recommendations keep Google and web scores separate and sort within each scale',()=>{
 assert.equal(typeof app.diningRecommendations,'function');
 const pompei=app.diningRecommendations('폼페이','google');
 const napoli=app.diningRecommendations('나폴리','google');
 assert.equal(pompei.length,2);assert.equal(napoli.length,2);
 for(const list of [pompei,napoli])for(const [i,r] of list.entries()){
  assert.equal(r.rating.max,5);assert.ok(r.rating.value>=4.5);
  assert.equal(r.rating.provider,'Google Maps');assert.equal(r.rating.verification,'live-browser');
  assert.equal(r.rating.checkedOn,'2026-12-31');assert.equal(r.rating.reviewCount,null);
  assert.match(r.rating.url,/^https:\/\/www.google.com\/maps\//);
  if(i)assert.ok(list[i-1].rating.value>=r.rating.value);
 }
 const web=app.diningRecommendations('나폴리','web');assert.equal(web.length,1);
 assert.equal(web[0].rating.provider,'TheFork');assert.equal(web[0].rating.max,10);
 assert.equal(web[0].rating.verification,'search-snippet');
 assert.equal(app.diningRecommendations('파리','google').length,0);
 assert.equal(app.diningRecommendations('나폴리','unknown').length,0);
});