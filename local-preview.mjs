// GATED PREVIEW & LOCAL RUN
import {mountPrivateApp} from './app.js';

async function boot() {
  const [appSdk, authSdk, data, core] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
    import('./data.mjs'),
    import('./core.mjs')
  ]);

  const app = appSdk.initializeApp({
    apiKey: 'AIzaSyA_placeholder_for_public_deployment',
    authDomain: 'family-trip-ff1e3.firebaseapp.com',
    projectId: 'family-trip-ff1e3',
    appId: '1:843764917591:web:20191180c15769d8d54a12'
  });
  const auth = authSdk.initializeAuth(app, {
    persistence: authSdk.browserLocalPersistence,
    popupRedirectResolver: authSdk.browserPopupRedirectResolver
  });

  await auth.authStateReady();

  const gate = document.getElementById('auth-gate');
  const loginBtn = document.getElementById('auth-login-btn');
  const statusEl = document.getElementById('auth-status');

  let mountedController = null;

  function renderAuth() {
    const user = auth.currentUser;
    if (user) {
      if (gate) gate.style.display = 'none';
      if (!mountedController) {
        const controller = new AbortController();
        mountedController = controller;
        mountPrivateApp(data, core, {signal: controller.signal});
      }
    } else {
      if (gate) gate.style.display = 'grid';
      if (mountedController) {
        mountedController.abort();
        mountedController = null;
      }
    }
  }

  authSdk.onAuthStateChanged(auth, () => {
    renderAuth();
  });

  loginBtn.onclick = async () => {
    loginBtn.disabled = true;
    statusEl.textContent = 'Google 로그인 창을 여는 중…';
    try {
      await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
      statusEl.textContent = '로그인 성공!';
    } catch (err) {
      statusEl.textContent = '로그인 실패: ' + (err?.message || '알 수 없는 오류');
      loginBtn.disabled = false;
    }
  };

  renderAuth();
}

boot().catch(err => {
  console.error(err);
  document.getElementById('itinerary').textContent = '여행 데이터를 불러오지 못했습니다.';
  document.getElementById('notice').textContent = '초기화 실패: ' + err.message;
});
