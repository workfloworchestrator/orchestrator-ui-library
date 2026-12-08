import { useEffect, useLayoutEffect } from 'react';

/**
 * `useLayoutEffect` in the browser: it runs before the browser paints, so measured layout does not jump.
 * `useEffect` on the server, where there is nothing to measure and `useLayoutEffect` gives a warning.
 */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
