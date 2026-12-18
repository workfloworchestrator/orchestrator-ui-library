import { useGetVersionsQuery } from '@/rtk/endpoints/versions';
import { compareVersions } from '@/utils/compareVersions';

const CORE_VERSION_PATTERN = /^orchestrator-core:?\s+(\S+)/;
const VERSION_PATTERN = /^\d+\.\d+/;

export const useIsOrchestratorCoreVersionSupported = (
  minimumVersion: string,
): { isSupported: boolean; isLoading: boolean } => {
  const { data, isFetching } = useGetVersionsQuery();

  const coreVersion = data?.version?.applicationVersions
    ?.map((applicationVersion) => CORE_VERSION_PATTERN.exec(applicationVersion)?.[1])
    .find((versionText) => versionText !== undefined);

  const isSupported =
    coreVersion !== undefined && VERSION_PATTERN.test(coreVersion) && compareVersions(coreVersion, minimumVersion) >= 0;

  return { isSupported, isLoading: isFetching && !data };
};
