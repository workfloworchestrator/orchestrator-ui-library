import { act, renderHook } from '@testing-library/react';

import { usePrefersReducedMotion } from './usePrefersReducedMotion';

describe('usePrefersReducedMotion', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');
  let reduceMotion: boolean;
  let listeners: Set<() => void>;

  beforeEach(() => {
    reduceMotion = false;
    listeners = new Set();
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn(() => ({
        get matches() {
          return reduceMotion;
        },
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
      })),
    });
  });

  afterEach(() => {
    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      delete (window as Partial<Window>).matchMedia;
    }
  });

  it('returns the current system setting', () => {
    reduceMotion = true;
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
  });

  it('follows changes of the system setting', () => {
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);

    act(() => {
      reduceMotion = true;
      listeners.forEach((listener) => listener());
    });

    expect(result.current).toBe(true);
  });

  it('stops listening on unmount', () => {
    const { unmount } = renderHook(() => usePrefersReducedMotion());
    unmount();
    expect(listeners.size).toBe(0);
  });
});
