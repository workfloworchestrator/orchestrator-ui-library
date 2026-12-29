import { useEffect, useRef } from 'react';

import { useCheckEngineStatus } from './useCheckEngineStatus';

/**
 * Blocks a form submit while the workflow engine is not running.
 *
 * Attach the returned ref to an element inside the <form> that owns the submit button. The submit
 * listener is registered on that form in the capture phase, so it runs before react-hook-form's
 * onSubmit: a blocked submit never reaches the API, the form keeps rendering with the values the
 * user typed, and the existing "engine is not running" popup is shown instead. When the engine does
 * run, the submit is replayed through form.requestSubmit() so it behaves like any other submit.
 *
 * Blocking up front matters because the API answers 503 for process endpoints of a paused engine,
 * and a 503 arriving inside the form turns into pydantic-forms' generic error screen.
 */
export const useEngineStatusSubmitGuard = () => {
  const { isEngineRunningNow } = useCheckEngineStatus();
  const containerRef = useRef<HTMLDivElement>(null);
  // The submit listener is registered once, so it must call the latest version of the check.
  const isEngineRunningNowRef = useRef(isEngineRunningNow);
  isEngineRunningNowRef.current = isEngineRunningNow;

  useEffect(() => {
    const form = containerRef.current?.closest('form');
    if (!form) {
      return;
    }

    // Per form, so a remount starts clean.
    let isReplay = false;
    // Swallows a second click/Enter while the engine status is still being fetched.
    let isChecking = false;

    const handleSubmit = async (event: SubmitEvent) => {
      if (isReplay) {
        return;
      }

      // Both are needed: stopPropagation keeps the event from react-hook-form's onSubmit,
      // preventDefault keeps the browser from submitting (and navigating) on its own.
      event.preventDefault();
      event.stopPropagation();

      if (isChecking) {
        return;
      }

      isChecking = true;
      let isEngineRunning = true;
      try {
        isEngineRunning = await isEngineRunningNowRef.current();
      } catch {
        // A status check that fails must not lock the form: let the API decide instead.
      } finally {
        isChecking = false;
      }

      if (!isEngineRunning) {
        return;
      }

      isReplay = true;
      try {
        form.requestSubmit();
      } finally {
        isReplay = false;
      }
    };

    form.addEventListener('submit', handleSubmit, true);
    return () => form.removeEventListener('submit', handleSubmit, true);
  }, []);

  return { containerRef };
};
