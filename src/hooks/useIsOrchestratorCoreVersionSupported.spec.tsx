import { renderHook } from '@testing-library/react';

import { useGetVersionsQuery } from '@/rtk/endpoints/versions';

import { useIsOrchestratorCoreVersionSupported } from './useIsOrchestratorCoreVersionSupported';

jest.mock('@/rtk/endpoints/versions', () => ({
  useGetVersionsQuery: jest.fn(),
}));

const mockVersionsQuery = jest.mocked(useGetVersionsQuery) as jest.Mock;

const withApplicationVersions = (applicationVersions: string[]) => ({
  data: { version: { applicationVersions } },
  isFetching: false,
});

describe('useIsOrchestratorCoreVersionSupported', () => {
  it.each([
    ['equal version', ['orchestrator-core 5.7.0'], true],
    ['core not first', ['orchestrator-ui 1.0.0', 'orchestrator-core 5.10.0'], true],
    ['older version', ['orchestrator-core 5.6.9'], false],
    ['pre-release', ['orchestrator-core 5.7.0a1'], false],
    ['unparsable version', ['orchestrator-core TEST-VERSION'], false],
    ['no core entry', ['orchestrator-ui 1.0.0'], false],
  ])('handles %s', (_description, applicationVersions, isSupported) => {
    mockVersionsQuery.mockReturnValue(withApplicationVersions(applicationVersions));

    const { result } = renderHook(() => useIsOrchestratorCoreVersionSupported('5.7.0'));

    expect(result.current).toEqual({ isSupported, isLoading: false });
  });

  it('is loading while fetching without data', () => {
    mockVersionsQuery.mockReturnValue({ isFetching: true, data: undefined });

    const { result } = renderHook(() => useIsOrchestratorCoreVersionSupported('5.7.0'));

    expect(result.current).toEqual({ isSupported: false, isLoading: true });
  });

  it('is unsupported on a fetch error', () => {
    mockVersionsQuery.mockReturnValue({
      error: {},
      isFetching: false,
      data: undefined,
    });

    const { result } = renderHook(() => useIsOrchestratorCoreVersionSupported('5.7.0'));

    expect(result.current).toEqual({ isSupported: false, isLoading: false });
  });
});
