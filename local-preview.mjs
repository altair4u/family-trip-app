import {firebasePublicConfig} from './firebase-public.mjs?v=private-v1';

// Authentication controls mounting; the backend independently enforces owner access.
export function createDemoController(auth, sdk, load, mount, nodes, {privateTrip = false} = {}) {
  const shellMarkup = typeof nodes.main.innerHTML === 'string' ? nodes.main.innerHTML : '';
  let uid = null, generation = 0, abort = null, clear = null;
  let disposed = false, popupBusy = false, signingOut = false, operation = 0, retryAllowed = false;
  function resetMount() {
    ++generation;
    abort?.abort();
    abort = null;
    const previousClear = clear;
    clear = null;
    // Cleanup must not prevent the root from being hidden and emptied.
    try { previousClear?.(); } catch { /* root is always cleared below */ }
    nodes.main.hidden = true;
    nodes.main.replaceChildren();
  }
  function gate(message, {retry = true, session = false} = {}) {
    retryAllowed = retry;
    nodes.gate.hidden = false;
    nodes.logout.hidden = !session;
    nodes.logout.disabled = signingOut;
    nodes.user.textContent = session ? 'Google 사용자' : '';
    nodes.login.disabled = !retryAllowed || popupBusy || signingOut;
    nodes.status.textContent = message;
  }
  resetMount();
  gate('로그인 준비 중…', {retry:false});

  async function sessionChanged(user) {
    if (disposed) return;
    if (!user) {
      resetMount(); uid = null;
      gate(privateTrip ? 'Google 로그인 후 본인 계정의 여행 자료를 확인하세요.' : 'Google 로그인으로 공개 데모를 체험하세요.');
      return;
    }
    if (signingOut || auth.currentUser?.uid !== user.uid) return;
    nodes.user.textContent = user.displayName || 'Google 사용자';
    if (uid === user.uid) return;
    resetMount(); uid = user.uid;
    const ticket = generation, expectedUid = user.uid;
    const controller = new AbortController();
    abort = controller;
    gate(privateTrip ? '보호된 여행 자료를 불러오는 중…' : '공개 데모를 불러오는 중…', {retry:false,session:true});
    nodes.user.textContent = user.displayName || 'Google 사용자';
    const current = () => !disposed && ticket === generation && auth.currentUser?.uid === expectedUid;
    try {
      const [data, core] = await load({user, signal:controller.signal});
      if (!current()) return;
      // Restore the trusted static shell, never a previous user's rendered DOM.
      nodes.main.innerHTML = shellMarkup;
      const cleanup = mount(data, core, {signal:controller.signal, storageNamespace:(privateTrip ? 'family-trip-private-v1-' : 'family-trip-demo-v2-')+encodeURIComponent(expectedUid)});
      if (typeof cleanup !== 'function') throw new Error('Synchronous cleanup required');
      // A mount can itself trigger an auth transition synchronously.
      if (!current()) { cleanup(); return; }
      clear = cleanup;
      nodes.main.hidden = false;
      nodes.gate.hidden = true;
      nodes.logout.hidden = false;
      nodes.logout.disabled = false;
      retryAllowed = false;
      nodes.login.disabled = true;
      nodes.status.textContent = privateTrip ? '본인 계정의 보호된 여행 자료 · 기록과 사진은 이 기기에만 저장됩니다.' : '공개 데모 · 실제 가족 일정이 아닙니다.';
    } catch {
      if (!current()) return;
      resetMount(); uid = null;
      gate(privateTrip ? '여행 자료를 열지 못했습니다. 자료 등록·계정 권한·인터넷 연결을 확인하고 다시 시도해 주세요.' : '데모를 열지 못했습니다. 다시 시도해 주세요.', {session:true});
    }
  }

  function authFailure() {
    if (disposed) return;
    resetMount(); uid = null;
    gate('인증 상태를 확인하지 못했습니다. 새로고침해 주세요.', {retry:false,session:Boolean(auth.currentUser)});
  }
  const unsubscribe = sdk.onAuthStateChanged(auth, sessionChanged, authFailure);
  const provider = new sdk.GoogleAuthProvider();
  nodes.login.onclick = async () => {
    if (disposed || nodes.login.disabled || popupBusy || signingOut) return;
    if (auth.currentUser) return sessionChanged(auth.currentUser);
    const ticket = ++operation;
    popupBusy = true;
    nodes.login.disabled = true;
    nodes.status.textContent = 'Google 로그인 창을 여는 중…';
    try {
      // SDK and provider are ready: no await before the popup call.
      await sdk.signInWithPopup(auth, provider);
      if (disposed || ticket !== operation) return;
      // The auth observer alone handles the successful session and mounting.
      if (!auth.currentUser) {
        nodes.status.textContent = '로그인 상태를 확인하지 못했습니다. 다시 시도해 주세요.';
      }
    } catch (error) {
      if (disposed || ticket !== operation || auth.currentUser) return;
      nodes.status.textContent = ['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(error?.code)
        ? '로그인을 취소했습니다. 다시 시도할 수 있습니다.'
        : '로그인하지 못했습니다. 팝업 설정을 확인하고 다시 시도해 주세요.';
    } finally {
      if (!disposed && ticket === operation) {
        popupBusy = false;
        nodes.login.disabled = !retryAllowed || signingOut;
      }
    }
  };
  nodes.logout.onclick = async () => {
    if (disposed || signingOut) return;
    ++operation; popupBusy = false; signingOut = true;
    resetMount(); uid = null;
    gate('로그아웃 중…', {retry:false,session:Boolean(auth.currentUser)});
    try {
      await sdk.signOut(auth);
      if (disposed) return;
      signingOut = false;
      gate(privateTrip ? '로그아웃했습니다. 여행 자료는 로그인 후 확인할 수 있습니다.' : '로그아웃했습니다. 공개 데모를 다시 체험할 수 있습니다.');
    } catch {
      if (disposed) return;
      signingOut = false;
      gate('로그아웃하지 못했습니다. 다시 시도해 주세요.', {retry:!auth.currentUser,session:Boolean(auth.currentUser)});
    }
  };
  return {
    dispose() {
      if (disposed) return;
      disposed = true; ++operation;
      unsubscribe(); resetMount(); uid = null;
      nodes.login.onclick = nodes.logout.onclick = null;
      gate(privateTrip ? '여행 수첩이 종료되었습니다.' : '데모가 종료되었습니다.', {retry:false});
    }
  };
}

const boots = new WeakMap();
const importBrowserSdk = () => Promise.all([
  import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
  import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
  import('./app.js?v=private-v1')
]);

export function bootDemo({document: doc = globalThis.document, importSdk = importBrowserSdk, privateTrip = false} = {}) {
  if (!doc) return Promise.resolve(null);
  if (boots.has(doc)) return boots.get(doc);
  const nodes = {
    login:doc.getElementById('auth-login-btn'), status:doc.getElementById('auth-status'),
    gate:doc.getElementById('auth-gate'), logout:doc.getElementById('demo-logout'),
    user:doc.getElementById('demo-user'), main:doc.querySelector('main')
  };
  const task = (async () => {
    try {
      if (Object.values(nodes).some(node => !node)) throw new Error('Demo shell incomplete');
      nodes.main.hidden = true;
      nodes.logout.hidden = true;
      nodes.gate.hidden = false;
      nodes.login.disabled = true;
      nodes.status.textContent = '로그인 준비 중…';
      const [appSdk, sdk, appModule] = await importSdk();
      const name = 'family-trip-public-demo';
      let app = appSdk.getApps().find(app => app.name === name), auth;
      if (app) {
        auth = sdk.getAuth(app);
        await sdk.setPersistence(auth, sdk.browserSessionPersistence);
      } else {
        app = appSdk.initializeApp(firebasePublicConfig, name);
        auth = sdk.initializeAuth(app, {
          persistence:sdk.browserSessionPersistence,
          popupRedirectResolver:sdk.browserPopupRedirectResolver
        });
      }
      return createDemoController(auth, sdk,
        ({user, signal}) => Promise.all([privateTrip
          ? import('./private-trip.mjs?v=private-v1').then(module => module.loadPrivateTrip({user, signal}))
          : import('./data.mjs?v=private-v1'), import('./core.mjs?v=private-v1')]),
        appModule.mountPrivateApp, nodes, {privateTrip});
    } catch {
      if (nodes.main) {nodes.main.hidden = true;nodes.main.replaceChildren();}
      if (nodes.logout) nodes.logout.hidden = true;
      if (nodes.gate) nodes.gate.hidden = false;
      if (nodes.login) {nodes.login.disabled = true;nodes.login.onclick = null;}
      if (nodes.status) nodes.status.textContent = '로그인 준비에 실패했습니다. 새로고침해 주세요.';
      return null;
    }
  })();
  boots.set(doc, task);
  return task;
}

export function bootPrivateTrip(options = {}) {
  return bootDemo({...options, privateTrip:true});
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {void bootPrivateTrip();}, {once:true});
  } else {
    void bootPrivateTrip();
  }
}
