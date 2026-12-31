import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

async function controllerFactory() {
  const source = await readFile(new URL('../local-preview.mjs', import.meta.url), 'utf8');
  assert.match(source, /export function createDemoController/, 'entry must export a testable controller');
  return (await import('../local-preview.mjs')).createDemoController;
}
const flush = () => new Promise(resolve => setImmediate(resolve));
const deferred = () => { let resolve, reject; const promise = new Promise((a,b) => {resolve=a;reject=b;}); return {promise,resolve,reject}; };
function fixture(create, overrides = {}) {
  const element = () => ({hidden:false, disabled:false, textContent:'', innerHTML:'<select id="day-selector"></select>', onclick:null, replaceChildren(){this.textContent='';this.innerHTML='';this.clears=(this.clears||0)+1;}});
  const nodes = Object.fromEntries(['login','status','gate','logout','user','main'].map(key => [key,element()]));
  const auth = {currentUser:null};
  const seen = {subscriptions:0, loads:0, mounts:[], clears:0, popups:0, signouts:0};
  let notify, fail;
  const sdk = {
    GoogleAuthProvider: class {},
    onAuthStateChanged(a, cb, error){seen.subscriptions++;notify=cb;fail=error;return () => {seen.unsubscribed=true;};},
    signInWithPopup(){seen.popups++;return Promise.resolve({user:{uid:'a'}});},
    signOut(){seen.signouts++;auth.currentUser=null;notify(null);return Promise.resolve();},
    ...overrides.sdk
  };
  const load = overrides.load || (() => {seen.loads++;return Promise.resolve([{synthetic:true},{core:true}]);});
  const mount = overrides.mount || ((data,core,{signal,storageNamespace}) => {seen.mounts.push({data,core,signal,storageNamespace});nodes.main.textContent='demo';return () => {seen.clears++;};});
  const controller = create(auth,sdk,load,mount,nodes);
  return {auth,sdk,seen,nodes,controller,emit(user){auth.currentUser=user;return notify(user);},notify(user){return notify(user);},fail(error){fail(error);}};
}

test('mount restores the static DOM shell after root clearing and across relogin', async () => {
 let f;let mounts=0;
 f=fixture(await controllerFactory(),{mount(){assert.match(f.nodes.main.innerHTML,/id="day-selector"/);mounts++;return ()=>{};}});
 await f.emit({uid:'a'});assert.equal(mounts,1);assert.equal(f.nodes.main.hidden,false);
 await f.emit(null);assert.equal(f.nodes.main.innerHTML,'');
 await f.emit({uid:'a'});assert.equal(mounts,2);assert.equal(f.nodes.main.hidden,false);
});

test('different signed-in users receive separate journal and photo namespaces', async () => {
 const f=fixture(await controllerFactory());
 await f.emit({uid:'a'});await f.emit({uid:'b'});
 assert.equal(f.seen.mounts[0].storageNamespace,'family-trip-demo-v2-a');
 assert.equal(f.seen.mounts[1].storageNamespace,'family-trip-demo-v2-b');
});

test('successful auth mounts once; duplicate UID callbacks do not import again', async () => {
  const f=fixture(await controllerFactory());
  await f.emit({uid:'a',displayName:'테스트'});
  await f.emit({uid:'a',displayName:'이름 변경'});
  assert.equal(f.seen.loads,1);
  assert.equal(f.seen.mounts.length,1);
  assert.equal(f.nodes.main.hidden,false);
  assert.equal(f.nodes.gate.hidden,true);
  assert.equal(f.nodes.logout.hidden,false);
  assert.equal(f.nodes.user.textContent,'이름 변경');
});

test('logout invalidates a delayed import', async () => {
  const pending=deferred();
  const f=fixture(await controllerFactory(),{load:()=>pending.promise});
  const job=f.emit({uid:'a'});
  await f.emit(null);
  pending.resolve([{},{}]); await job;
  assert.equal(f.seen.mounts.length,0);
  assert.equal(f.nodes.main.hidden,true);
});

test('account change rejects old loader even when it resolves last', async () => {
  const a=deferred(), b=deferred(); let calls=0;
  const f=fixture(await controllerFactory(),{load:()=>++calls===1?a.promise:b.promise});
  const first=f.emit({uid:'a'}), second=f.emit({uid:'b'});
  b.resolve([{owner:'b'},{}]); await second;
  a.resolve([{owner:'a'},{}]); await first;
  assert.equal(f.seen.mounts.length,1);
  assert.equal(f.seen.mounts[0].data.owner,'b');
});

test('UID check blocks stale completion before a delayed observer notification', async () => {
  const pending=deferred();
  const f=fixture(await controllerFactory(),{load:()=>pending.promise});
  const job=f.emit({uid:'a'});
  f.auth.currentUser={uid:'b'};
  pending.resolve([{},{}]); await job;
  assert.equal(f.seen.mounts.length,0);
});

test('account change and signout abort and synchronously clear mounts', async () => {
  const f=fixture(await controllerFactory());
  await f.emit({uid:'a'}); const first=f.seen.mounts[0].signal;
  await f.emit({uid:'b'});
  assert.equal(first.aborted,true);
  assert.equal(f.seen.clears,1);
  const second=f.seen.mounts[1].signal;
  await f.emit(null);
  assert.equal(second.aborted,true);
  assert.equal(f.seen.clears,2);
  assert.equal(f.nodes.main.textContent,'');
});

test('login invokes popup synchronously and only observer mounts', async () => {
  const f=fixture(await controllerFactory()); await f.emit(null);
  const pending=f.nodes.login.onclick();
  assert.equal(f.seen.popups,1,'popup starts in click stack');
  await pending;
  assert.equal(f.seen.loads,0,'popup result without current session never loads');
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.login.disabled,false);
  assert.match(f.nodes.status.textContent,/다시/);
  await f.emit({uid:'a'});
  assert.equal(f.seen.mounts.length,1);
});

test('popup cancellation re-enables login without raw errors', async () => {
  const f=fixture(await controllerFactory(),{sdk:{signInWithPopup(){throw Object.assign(new Error('secret detail'),{code:'auth/popup-closed-by-user'});}}});
  await f.emit(null); await f.nodes.login.onclick();
  assert.equal(f.nodes.login.disabled,false);
  assert.match(f.nodes.status.textContent,/취소/);
  assert.doesNotMatch(f.nodes.status.textContent,/secret/);
});

test('signout click clears immediately before network completion', async () => {
  const pending=deferred();
  const f=fixture(await controllerFactory(),{sdk:{signOut(){return pending.promise;}}});
  await f.emit({uid:'a'}); const signal=f.seen.mounts[0].signal;
  const job=f.nodes.logout.onclick();
  assert.equal(signal.aborted,true);
  assert.equal(f.seen.clears,1);
  assert.equal(f.nodes.main.hidden,true);
  pending.resolve(); await job;
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.logout.hidden,true);
});

test('signout failure stays cleared and offers retry, never claims signed out', async () => {
  const f=fixture(await controllerFactory(),{sdk:{signOut(){return Promise.reject(new Error('secret'));}}});
  await f.emit({uid:'a'}); await f.nodes.logout.onclick();
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.main.textContent,'');
  assert.equal(f.nodes.logout.disabled,false);
  assert.equal(f.nodes.logout.hidden,false);
  assert.match(f.nodes.status.textContent,/로그아웃.*다시/);
  assert.doesNotMatch(f.nodes.status.textContent,/secret/);
});

test('load and mount failures can retry same UID through login button', async () => {
  for (const stage of ['load','mount']) {
    let attempt=0;
    const options=stage==='load'?{load(){if(++attempt===1)throw new Error('secret');return Promise.resolve([{},{}]);}}:{mount(){if(++attempt===1)throw new Error('secret');return ()=>{};}};
    const f=fixture(await controllerFactory(),options);
    await f.emit({uid:'a'});
    assert.equal(f.nodes.main.hidden,true);
    assert.equal(f.nodes.login.disabled,false);
    assert.doesNotMatch(f.nodes.status.textContent,/secret/);
    await f.nodes.login.onclick();
    assert.equal(f.nodes.main.hidden,false);
  }
});

for (const stage of ['load', 'mount']) {
  test(`pending popup settlement restores same-UID retry after ${stage} failure`, async () => {
    const popup = deferred();
    let attempts = 0, popups = 0;
    const namespaces = [];
    const options = {
      sdk: {signInWithPopup(){popups++;return popup.promise;}},
      ...(stage === 'load'
        ? {load(){if (++attempts === 1) throw new Error('synthetic failure');return Promise.resolve([{},{}]);}}
        : {}),
      mount(data, core, {storageNamespace}) {
        namespaces.push(storageNamespace);
        if (stage === 'mount' && ++attempts === 1) throw new Error('synthetic failure');
        return () => {};
      }
    };
    const f = fixture(await controllerFactory(), options);
    await f.emit(null);
    const login = f.nodes.login.onclick();
    await f.emit({uid:'retry-user'});
    assert.equal(f.nodes.main.hidden, true);
    assert.equal(f.nodes.login.disabled, true, 'pending popup still suppresses retry');
    popup.resolve({user:f.auth.currentUser});
    await login;
    assert.equal(f.nodes.main.hidden, true);
    assert.equal(f.nodes.gate.hidden, false);
    assert.equal(f.nodes.login.disabled, false, 'failed authenticated mount must become retryable');
    await f.nodes.login.onclick();
    assert.equal(attempts, 2);
    assert.equal(popups, 1, 'retry uses the existing session without another popup');
    assert.ok(namespaces.every(namespace => namespace === 'family-trip-demo-v2-retry-user'));
    assert.equal(f.nodes.main.hidden, false);
    assert.equal(f.nodes.gate.hidden, true);
    assert.equal(f.nodes.login.disabled, true);
  });
}

test('popup settlement does not enable retry during loading or after mounting', async () => {
  for (const settleAfterMount of [false, true]) {
    const popup = deferred(), load = deferred();
    const f = fixture(await controllerFactory(), {
      sdk:{signInWithPopup(){return popup.promise;}}, load:()=>load.promise
    });
    await f.emit(null);
    const login = f.nodes.login.onclick();
    const mounting = f.emit({uid:'a'});
    if (settleAfterMount) {load.resolve([{},{}]);await mounting;}
    popup.resolve({user:f.auth.currentUser});await login;
    assert.equal(f.nodes.login.disabled, true);
    if (!settleAfterMount) {
      assert.equal(f.nodes.main.hidden, true);
      load.resolve([{},{}]);await mounting;
    }
    assert.equal(f.nodes.main.hidden, false);
    assert.equal(f.nodes.login.disabled, true);
  }
});

test('auth observer failure fails closed and dispose invalidates pending loads', async () => {
  const f=fixture(await controllerFactory()); await f.emit({uid:'a'});
  f.fail(new Error('secret'));
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.seen.clears,1);
  assert.doesNotMatch(f.nodes.status.textContent,/secret/);
  const pending=deferred();
  const g=fixture(await controllerFactory(),{load:()=>pending.promise});
  const job=g.emit({uid:'a'}); g.controller.dispose();
  pending.resolve([{},{}]); await job;
  assert.equal(g.seen.mounts.length,0);
  assert.equal(g.seen.unsubscribed,true);
});

function bootFixture() {
  const node=()=>({hidden:false,disabled:false,textContent:'',replaceChildren(){this.textContent='';}});
  const ids=['auth-login-btn','auth-status','auth-gate','demo-logout','demo-user'];
  const elements=Object.fromEntries(ids.map(id=>[id,node()])); elements.main=node();
  const document={getElementById:id=>elements[id],querySelector:selector=>elements[selector]};
  const seen={apps:[],initializations:0,subscriptions:0};
  const auth={currentUser:null}; const persistence={session:true};
  const sdk={browserSessionPersistence:persistence,browserPopupRedirectResolver:{},GoogleAuthProvider:class {},
    initializeAuth(app,options){seen.options=options;return auth;},
    getAuth(){return auth;},setPersistence(a,p){seen.persistence=p;return Promise.resolve();},
    onAuthStateChanged(a,cb){seen.subscriptions++;cb(null);return ()=>{};},signInWithPopup(){},signOut(){}};
  const appSdk={getApps:()=>seen.apps,initializeApp(config,name){seen.initializations++;seen.config=config;const app={name};seen.apps.push(app);return app;}};
  return {document,elements,seen,sdk,appSdk,auth,importSdk:()=>Promise.resolve([appSdk,sdk,{mountPrivateApp(){return ()=>{};}}])};
}

test('existing fixed app uses session persistence without creating a second app', async () => {
  const {bootDemo}=await import('../local-preview.mjs');
  const f=bootFixture(); f.seen.apps.push({name:'family-trip-public-demo'});
  await bootDemo({document:f.document,importSdk:f.importSdk});
  assert.equal(f.seen.initializations,0);
  assert.equal(f.seen.persistence,f.sdk.browserSessionPersistence);
  assert.equal(f.seen.subscriptions,1);
});

test('pending duplicate auth does not multiply loaders and generation blocks same-UID return', async () => {
  const first=deferred(), second=deferred(); let loads=0;
  const f=fixture(await controllerFactory(),{load:()=>++loads===1?first.promise:second.promise});
  const old=f.emit({uid:'a'}); await f.emit({uid:'a'});
  assert.equal(loads,1);
  await f.emit(null); const fresh=f.emit({uid:'a'});
  first.resolve([{old:true},{}]); await old;
  assert.equal(f.seen.mounts.length,0);
  second.resolve([{fresh:true},{}]); await fresh;
  assert.equal(f.seen.mounts.length,1);
  assert.equal(f.seen.mounts[0].data.fresh,true);
});

test('double clicks cannot start two popup requests and cancellation permits retry', async () => {
  const request=deferred(); let popups=0;
  const f=fixture(await controllerFactory(),{sdk:{signInWithPopup(){popups++;return request.promise;}}});
  await f.emit(null);
  const first=f.nodes.login.onclick(); await f.nodes.login.onclick();
  assert.equal(popups,1);
  request.reject({code:'auth/popup-closed-by-user'}); await first;
  await f.nodes.login.onclick(); assert.equal(popups,2);
});

test('cleanup errors cannot retain mounted DOM on signout', async () => {
  let signal;
  const f=fixture(await controllerFactory(),{mount(data,core,options){signal=options.signal;return ()=>{throw new Error('secret');};}});
  await f.emit({uid:'a'}); f.nodes.main.textContent='old'; await f.emit(null);
  assert.equal(signal.aborted,true);
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.main.textContent,'');
});

test('missing synchronous cleanup fails closed instead of accepting an invalid mount', async () => {
  const f=fixture(await controllerFactory(),{mount(){return undefined;}});
  await f.emit({uid:'a'});
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.login.disabled,false);
  assert.match(f.nodes.status.textContent,/다시/);
});

test('browser boot fixes app name and session persistence; repeat boot subscribes once', async () => {
  const entry=await import('../local-preview.mjs');
  assert.equal(typeof entry.bootDemo,'function');
  const f=bootFixture();
  const first=await entry.bootDemo({document:f.document,importSdk:f.importSdk});
  const second=await entry.bootDemo({document:f.document,importSdk:f.importSdk});
  assert.equal(first,second);
  assert.equal(f.seen.initializations,1);
  assert.equal(f.seen.apps[0].name,'family-trip-public-demo');
  assert.equal(f.seen.options.persistence,f.sdk.browserSessionPersistence);
  assert.equal(f.seen.subscriptions,1);
  assert.equal(f.seen.config.projectId,'family-trip-ff1e3');
  assert.equal(f.elements['auth-login-btn'].disabled,false);
});

test('SDK and init failure fail closed with concise message', async () => {
  const entry=await import('../local-preview.mjs');
  assert.equal(typeof entry.bootDemo,'function');
  for (const phase of ['sdk','init']) {
    const f=bootFixture();
    if(phase==='init')f.sdk.initializeAuth=()=>{throw new Error('secret');};
    await entry.bootDemo({document:f.document,importSdk:phase==='sdk'?()=>Promise.reject(new Error('secret')):f.importSdk});
    assert.equal(f.elements.main.hidden,true);
    assert.equal(f.elements['demo-logout'].hidden,true);
    assert.equal(f.elements['auth-login-btn'].disabled,true);
    assert.match(f.elements['auth-status'].textContent,/새로고침/);
    assert.doesNotMatch(f.elements['auth-status'].textContent,/secret/);
  }
});

test('public Firebase config matches the intentionally public login-test config', async () => {
  const source=await readFile(new URL('../login-test.html',import.meta.url),'utf8');
  const {firebasePublicConfig}=await import('../firebase-public.mjs');
  const key=/apiKey:'([^']+)'/.exec(source)?.[1];
  assert.ok(key);
  assert.ok(firebasePublicConfig.apiKey===key,'public config must use the existing project key');
  assert.equal(Object.isFrozen(firebasePublicConfig),true);
});

test('every local browser module bypasses legacy unversioned service-worker cache', async () => {
  const source=await readFile(new URL('../local-preview.mjs',import.meta.url),'utf8');
  const imports=[...source.matchAll(/(?:from\s*|import\s*\()(['"])(\.\/[^'"]+)\1/g)].map(match=>match[2]);
  assert.deepEqual(imports.sort(),['./app.js?v=private-v1','./core.mjs?v=private-v1','./data.mjs?v=private-v1','./firebase-public.mjs?v=private-v1','./private-trip.mjs?v=private-v1'].sort());
  assert.doesNotMatch(source,/serviceWorker\.register/,'parent owns early SW migration');
});

test('signed-out observer imports no demo modules and clears the root', async () => {
  const f=fixture(await controllerFactory());
  await f.emit(null);
  assert.equal(f.seen.subscriptions,1);
  assert.equal(f.seen.loads,0);
  assert.equal(f.nodes.main.hidden,true);
  assert.equal(f.nodes.logout.hidden,true);
  assert.equal(f.nodes.gate.hidden,false);
  assert.equal(f.nodes.login.disabled,false);
  assert.equal(f.nodes.main.textContent,'');
});
