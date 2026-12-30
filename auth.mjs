// Client orchestration only: the data service MUST enforce family membership.
// Never use this gate as a replacement for server-side access controls.
// Adapter contract: getSession() resolves to null or a non-array object with
// a nonblank string uid. SDK-specific sessions must be normalized by adapters.
function validSession(session) {
  return session !== null && typeof session === 'object' && !Array.isArray(session)
    && typeof session.uid === 'string' && Boolean(session.uid.trim());
}
export function createPrivateDataGate({auth, loadPrivateData} = {}) {
  let generation = 0;
  return {
    // Call on every auth lifecycle transition, including same-uid re-login.
    // Invalidates pending results only; does not cancel requests or sign out.
    invalidate() { ++generation; },
    async load() {
    const currentGeneration = generation;
    if (typeof auth?.getSession !== 'function' || typeof loadPrivateData !== 'function') {
      throw new Error('AUTH_UNAVAILABLE');
    }
    const session = await auth.getSession();
    if (currentGeneration !== generation) throw new Error('AUTH_CHANGED');
    if (!validSession(session)) {
      throw new Error('AUTH_REQUIRED');
    }
    const uid = session.uid;
    const result = await loadPrivateData(session);
    // Do not re-enter the adapter for a request from an obsolete lifecycle.
    if (currentGeneration !== generation) throw new Error('AUTH_CHANGED');
    const current = await auth.getSession();
    if (currentGeneration !== generation || !validSession(current) || current.uid !== uid) {
      throw new Error('AUTH_CHANGED');
    }
    return result;
  }};
}
