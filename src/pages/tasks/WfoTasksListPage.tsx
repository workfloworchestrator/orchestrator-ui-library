import React from 'react';

import type { WfoProcessesStructuredSearchListProps } from '@/components';
import { WfoLoading } from '@/components/WfoLoading';
import { useIsOrchestratorCoreVersionSupported } from '@/hooks';

import { WfoTasksLegacyListPage } from './WfoTasksLegacyListPage';
import { WfoTasksStructuredSearchListPage } from './WfoTasksStructuredSearchListPage';

const MINIMUM_ORCHESTRATOR_CORE_VERSION_FOR_STRUCTURED_SEARCH = '5.8.0';

export type WfoTasksListPageProps = {
  overrideDefaultTableColumns?: WfoProcessesStructuredSearchListProps['overrideDefaultTableColumns'];
};

export const WfoTasksListPage = ({ overrideDefaultTableColumns }: WfoTasksListPageProps) => {
  const { isSupported, isLoading } = useIsOrchestratorCoreVersionSupported(
    MINIMUM_ORCHESTRATOR_CORE_VERSION_FOR_STRUCTURED_SEARCH,
  );

  if (isLoading) {
    return <WfoLoading />;
  }

  return isSupported ?
      <WfoTasksStructuredSearchListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />
    : <WfoTasksLegacyListPage />;
};
