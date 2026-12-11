import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const getReducedMotionQuery = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' ?
    window.matchMedia(REDUCED_MOTION_QUERY)
  : null;

const subscribeToReducedMotion = (onChange: () => void) => {
  const reducedMotionQuery = getReducedMotionQuery();
  reducedMotionQuery?.addEventListener('change', onChange);
  return () => reducedMotionQuery?.removeEventListener('change', onChange);
};

/** True when the user asks the system for less motion. Follows changes live. False on the server. */
export const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeToReducedMotion,
    () => getReducedMotionQuery()?.matches ?? false,
    () => false,
  );
