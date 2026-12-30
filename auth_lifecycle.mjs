// Adapter contract: subscribe(listener) reports EVERY auth transition (including
// same-uid re-login) and returns a synchronous unsubscribe function.
// Notifications invalidate only: the caller explicitly starts the next session.
// This module neither authenticates users nor replaces server-side family ACLs.
export function bindPrivateAuthLifecycle({auth, session} = {}) {
  if (typeof session?.stop !== 'function') {
    throw new Error('AUTH_LIFECYCLE_UNAVAILABLE');
  }
  let active = true;
  let unsubscribe;
  try {
    // A missing adapter subscription must invalidate pending data too.
    if (typeof auth?.subscribe !== 'function') throw new Error('AUTH_LIFECYCLE_UNAVAILABLE');
    unsubscribe = auth.subscribe(() => {
      if (active) session.stop();
    });
    if (typeof unsubscribe !== 'function') throw new Error('AUTH_UNSUBSCRIBE_REQUIRED');
  } catch (error) {
    active = false;
    try {
      session.stop();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'AUTH_LIFECYCLE_CLEANUP_FAILED');
    }
    throw error;
  }
  return function dispose() {
    if (!active) return;
    active = false;
    try {
      unsubscribe();
    } catch (error) {
      try {
        session.stop();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], 'AUTH_LIFECYCLE_CLEANUP_FAILED');
      }
      throw error;
    }
    session.stop();
  };
}
