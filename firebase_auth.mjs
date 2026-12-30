// The SDK is injected so the session contract can be tested without network access.
export function createFirebaseAuth(auth, sdk) {
  return {
    async getSession() {
      await auth.authStateReady();
      const uid = auth.currentUser?.uid;
      return typeof uid === 'string' && uid.trim() ? {uid} : null;
    },
    // Includes sign-in, sign-out and token refresh; never auto-start private UI.
    // https://firebase.google.com/docs/reference/js/auth#onidtokenchanged
    subscribe(listener) { return sdk.onIdTokenChanged(auth, listener); },
    signIn() { return sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()); },
    signOut() { return sdk.signOut(auth); }
  };
}
