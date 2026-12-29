import { renderHook } from '@testing-library/react';

import { EngineStatus, ToastTypes } from '@/types';

import { useCheckEngineStatus } from './useCheckEngineStatus';

const mockRefetch = jest.fn();
const mockShowToastMessage = jest.fn();

jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('@/hooks', () => ({
  useShowToastMessage: () => ({ showToastMessage: mockShowToastMessage }),
}));

// `data` mimics RTK Query's cached result from the render that created the closure.
jest.mock('@/rtk/endpoints', () => ({
  useGetEngineStatusQuery: () => ({
    data: { engineStatus: EngineStatus.RUNNING },
    refetch: mockRefetch,
  }),
}));

describe('useCheckEngineStatus', () => {
  it('reports the engine as running without a toast', async () => {
    mockRefetch.mockResolvedValue({ data: { engineStatus: EngineStatus.RUNNING } });

    const { result } = renderHook(() => useCheckEngineStatus());

    await expect(result.current.isEngineRunningNow()).resolves.toBe(true);
    expect(mockShowToastMessage).not.toHaveBeenCalled();
  });

  it('uses the refetched status, not the cached one, when the engine was paused after the page rendered', async () => {
    mockRefetch.mockResolvedValue({ data: { engineStatus: EngineStatus.PAUSED } });

    const { result } = renderHook(() => useCheckEngineStatus());

    await expect(result.current.isEngineRunningNow()).resolves.toBe(false);
    expect(mockShowToastMessage).toHaveBeenCalledWith(
      ToastTypes.ERROR,
      'notAllowedWhenEngineIsNotRunningMessage',
      'notAllowedWhenEngineIsNotRunningTitle',
    );
  });

  it('treats an engine in transition as not running', async () => {
    mockRefetch.mockResolvedValue({ data: { engineStatus: EngineStatus.PAUSING } });

    const { result } = renderHook(() => useCheckEngineStatus());

    await expect(result.current.isEngineRunningNow()).resolves.toBe(false);
    expect(mockShowToastMessage).toHaveBeenCalled();
  });
});
