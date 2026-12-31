import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createDemoController} from '../local-preview.mjs';
function setup(load) {
 const el=()=>({hidden:false,disabled:false,innerHTML:'<section>trusted shell</section>',textContent:'',replaceChildren(){this.innerHTML='';this.textContent='';}});
 const nodes=Object.fromEntries(['main','gate','status','login','logout','user'].map(k=>[k,el()]));
 const auth={currentUser:null};let notify;const mounts=[];
 const sdk={GoogleAuthProvider:class{},onAuthStateChanged(a,cb){notify=cb;return()=>{};},signOut:async()=>{auth.currentUser=null;await notify(null);}};
 const controller=createDemoController(auth,sdk,load,(data,core,options)=>{mounts.push({data,options});return()=>{};},nodes,{privateTrip:true});
 return {auth,nodes,mounts,controller,async emit(user){auth.currentUser=user;return notify(user);}};
}
test('private controller passes authenticated user and cancellable signal to loader and isolates production records',async()=>{
 let received;const f=setup(async options=>{received=options;return [{TRIP:{title:'Synthetic private trip'}},{}];});
 const user={uid:'synthetic-owner'};await f.emit(user);
 assert.equal(received?.user,user);assert.ok(received.signal instanceof AbortSignal);
 assert.equal(f.mounts[0].options.storageNamespace,'family-trip-private-v1-synthetic-owner');
 assert.doesNotMatch(f.nodes.status.textContent,/데모|시연/);
 await f.emit(null);assert.equal(received.signal.aborted,true);assert.equal(f.nodes.main.hidden,true);
 assert.doesNotMatch(f.nodes.status.textContent,/데모|시연/);
});
test('private missing data fails closed without loading demo or exposing backend errors',async()=>{
 const f=setup(async()=>{throw Object.assign(new Error('secret backend payload'),{code:'not-found'});});
 await f.emit({uid:'synthetic-owner'});assert.equal(f.mounts.length,0);assert.equal(f.nodes.main.hidden,true);
 assert.match(f.nodes.status.textContent,/여행 자료/);assert.doesNotMatch(f.nodes.status.textContent,/secret|데모|시연/);
 assert.equal(f.nodes.login.disabled,false);assert.equal(f.nodes.logout.hidden,false);
});
test('browser default starts private loader after auth rather than synthetic module',async()=>{
 const src=await readFile(new URL('../local-preview.mjs',import.meta.url),'utf8');
 assert.match(src,/export function bootPrivateTrip/);assert.match(src,/private-trip\.mjs\?v=private-v1/);
 const auto=src.slice(src.indexOf("if (typeof document !== 'undefined')"));
 assert.match(auto,/bootPrivateTrip\(\)/);assert.doesNotMatch(auto,/bootDemo\(\)/);
});
