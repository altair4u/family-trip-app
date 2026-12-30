// GATED PREVIEW & RACE-CONDITION FREE REDIRECT
import {mountPrivateApp} from './app.js';

async function boot() {
  const gate = document.getElementById('auth-gate');
  const loginBtn = document.getElementById('auth-login-btn');
  const statusEl = document.getElementById('auth-status');
  const apiKeyGroup = document.getElementById('api-key-group');
  const apiKeyInput = document.getElementById('api-key-input');

  let savedApiKey = localStorage.getItem('family_trip_firebase_api_key') || '';

  if (apiKeyInput && savedApiKey) {
    apiKeyInput.value = savedApiKey;
  }

  if (!savedApiKey || !savedApiKey.startsWith('AIza')) {
    if (apiKeyGroup) apiKeyGroup.style.display = 'block';
    return; // Stop boot until API key is provided
  }

  if (gate) gate.style.display = 'grid';
  if (statusEl) statusEl.textContent = '인증 상태 확인 중…';

  loginBtn.onclick = async () => {
    let apiKey = apiKeyInput ? apiKeyInput.value.trim() : '';
    if (!apiKey) {
      apiKey = localStorage.getItem('family_trip_firebase_api_key') || '';
    }

    if (!apiKey || !apiKey.startsWith('AIza')) {
      statusEl.textContent = '유효한 Firebase Web API Key를 입력해 주세요 (AIza로 시작).';
      if (apiKeyGroup) apiKeyGroup.style.display = 'block';
      loginBtn.disabled = false;
      return;
    }

    localStorage.setItem('family_trip_firebase_api_key', apiKey);

    loginBtn.disabled = true;
    statusEl.textContent = 'Google 로그인 페이지로 이동 중…';

    try {
      const [appSdk, authSdk] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')
      ]);

      const app = appSdk.initializeApp({
        apiKey: apiKey,
        authDomain: 'family-trip-ff1e3.firebaseapp.com',
        projectId: 'family-trip-ff1e3',
        appId: '1:843764917591:web:20191180c15769d8d54a12'
      }, 'mainApp' + Date.now());
      
      const auth = authSdk.initializeAuth(app, {
        persistence: authSdk.browserLocalPersistence,
        popupRedirectResolver: authSdk.browserPopupRedirectResolver
      });

      await authSdk.signInWithRedirect(auth, new authSdk.GoogleAuthProvider());
    } catch (err) {
      statusEl.textContent = '로그인 오류: ' + (err?.message || '알 수 없는 오류');
      loginBtn.disabled = false;
      if (err?.message && err.message.includes('api-key')) {
        localStorage.removeItem('family_trip_firebase_api_key');
        if (apiKeyGroup) apiKeyGroup.style.display = 'block';
      }
    }
  };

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
    }, 'mainAppInit' + Date.now());
    
    const auth = authSdk.initializeAuth(app, {
      persistence: authSdk.browserLocalPersistence,
      popupRedirectResolver: authSdk.browserPopupRedirectResolver
    });

    await auth.authStateReady();

    try {
      const result = await authSdk.getRedirectResult(auth);
      if (result?.user) {
        console.log('Redirect sign-in success:', result.user.email);
      }
    } catch (redirectErr) {
      console.warn('Redirect result error:', redirectErr);
      if (statusEl) statusEl.textContent = '로그인 오류: ' + redirectErr.message;
    }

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
        if (gate) {
          gate.style.display = 'grid';
          if (statusEl) statusEl.textContent = '';
        }
        if (mountedController) {
          mountedController.abort();
          mountedController = null;
        }
      }
    });
  } catch (e) {
    console.error('Auth boot error:', e);
    if (gate) gate.style.display = 'grid';
    if (statusEl) statusEl.textContent = '초기화 오류: ' + e.message;
    localStorage.removeItem('family_trip_firebase_api_key');
    if (apiKeyGroup) apiKeyGroup.style.display = 'block';
  }
}

boot().catch(err => {
  console.error(err);
  document.getElementById('notice').textContent = '초기화실패: ' + err.message;
});
