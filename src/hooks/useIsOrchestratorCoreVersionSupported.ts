import { useGetVersionsQuery } from '@/rtk/endpoints/versions';
import { compareVersions } from '@/utils/compareVersions';

const CORE_VERSION_PREFIX = 'orchestrator-core ';
const VERSION_PATTERN = /^\d+\.\d+/;

export const useIsOrchestratorCoreVersionSupported = (
  minimumVersion: string,
): { isSupported: boolean; isLoading: boolean } => {
  const { data, isFetching } = useGetVersionsQuery();

  const coreVersion = data?.version?.applicationVersions
    ?.find((applicationVersion) => applicationVersion.startsWith(CORE_VERSION_PREFIX))
    ?.slice(CORE_VERSION_PREFIX.length)
    .trim();

  const isSupported =
    coreVersion !== undefined && VERSION_PATTERN.test(coreVersion) && compareVersions(coreVersion, minimumVersion) >= 0;

  return { isSupported, isLoading: isFetching && !data };
};
