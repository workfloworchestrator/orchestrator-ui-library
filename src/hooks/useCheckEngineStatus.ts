import { useCallback } from 'react';

import { useTranslations } from 'next-intl';

import { useShowToastMessage } from '@/hooks';
import { useGetEngineStatusQuery } from '@/rtk/endpoints';
import { EngineStatus, ToastTypes } from '@/types';

/**
 * The one place that decides what "the engine is not running" looks like to the user.
 * Shown when a start/resume/submit action is attempted while the engine is paused or pausing.
 */
export const useEngineNotRunningToast = () => {
  const tErrors = useTranslations('errors');
  const { showToastMessage } = useShowToastMessage();

  return useCallback(() => {
    showToastMessage(
      ToastTypes.ERROR,
      tErrors('notAllowedWhenEngineIsNotRunningMessage'),
      tErrors('notAllowedWhenEngineIsNotRunningTitle'),
    );
  }, [showToastMessage, tErrors]);
};

export const useCheckEngineStatus = () => {
  const { refetch } = useGetEngineStatusQuery();
  const notifyEngineNotRunning = useEngineNotRunningToast();

  const isEngineRunningNow = async () => {
    // Use the refetched status, not the one from the render that created this closure: a pause
    // that happened since the page was rendered would otherwise go unnoticed on the first check.
    const { data } = await refetch();
    const isEngineRunning = data?.engineStatus === EngineStatus.RUNNING;

    if (!isEngineRunning) {
      notifyEngineNotRunning();
    }

    return isEngineRunning;
  };

  return {
    isEngineRunningNow,
  };
};
