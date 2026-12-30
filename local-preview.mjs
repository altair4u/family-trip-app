// GATED PREVIEW & LOCAL RUN WITH DYNAMIC API KEY
import {mountPrivateApp} from './app.js';

async function boot() {
  const gate = document.getElementById('auth-gate');
  const loginBtn = document.getElementById('auth-login-btn');
  const statusEl = document.getElementById('auth-status');
  const apiKeyGroup = document.getElementById('api-key-group');
  const apiKeyInput = document.getElementById('api-key-input');

  let savedApiKey = localStorage.getItem('family_trip_firebase_api_key') || '';

  if (!savedApiKey) {
    if (apiKeyGroup) apiKeyGroup.style.display = 'block';
  }

  loginBtn.onclick = async () => {
    if (!savedApiKey && apiKeyInput) {
      savedApiKey = apiKeyInput.value.trim();
      if (!savedApiKey) {
        statusEl.textContent = 'Firebase API 키를 입력해 주세요.';
        return;
      }
      localStorage.setItem('family_trip_firebase_api_key', savedApiKey);
    }

    loginBtn.disabled = true;
    statusEl.textContent = 'Firebase 인증 초기화 및 로그인 중…';

    try {
      const [appSdk, authSdk, data, core] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
        import('./data.mjs'),
        import('./core.mjs')
      ]);

      const app = appSdk.initializeApp({
        apiKey: savedApiKey,
        authDomain: 'family-trip-ff1e3.firebaseapp.com',
        projectId: 'family-trip-ff1e3',
        appId: '1:843764917591:web:20191180c15769d8d54a12'
      });
      const auth = authSdk.initializeAuth(app, {
        persistence: authSdk.browserLocalPersistence,
        popupRedirectResolver: authSdk.browserPopupRedirectResolver
      });

      await auth.authStateReady();
      await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
      statusEl.textContent = '로그인 성공!';
    } catch (err) {
      statusEl.textContent = '로그인 실패: ' + (err?.message || '알 수 없는 오류');
      loginBtn.disabled = false;
      if (err?.message && err.message.includes('api-key')) {
        localStorage.removeItem('family_trip_firebase_api_key');
        savedApiKey = '';
        if (apiKeyGroup) apiKeyGroup.style.display = 'block';
      }
    }
  };

  // Auto-init if API key is already stored
  if (savedApiKey) {
    try {
      const [appSdk, authSdk, data, core] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'),
        import('./data.mjs'),
        import('./core.mjs')
      ]);

      const app = appSdk.initializeApp({
        apiKey: savedApiKey,
        authDomain: 'family-trip-ff1e3.firebaseapp.com',
        projectId: 'family-trip-ff1e3',
        appId: '1:843764917591:web:20191180c15769d8d54a12'
      });
      const auth = authSdk.initializeAuth(app, {
        persistence: authSdk.browserLocalPersistence,
        popupRedirectResolver: authSdk.browserPopupRedirectResolver
      });

      await auth.authStateReady();
      
      let mountedController = null;
      authSdk.onAuthStateChanged(auth, (user) => {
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
      });
    } catch (e) {
      console.error(e);
    }
  }
}

boot().catch(err => {
  console.error(err);
  document.getElementById('notice').textContent = '초기화 실패: ' + err.message;
});
