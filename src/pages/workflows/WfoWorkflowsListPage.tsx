import React from 'react';

import type { WfoProcessesStructuredSearchListProps } from '@/components';
import { WfoLoading } from '@/components/WfoLoading';
import { useIsOrchestratorCoreVersionSupported } from '@/hooks';

import { WfoWorkflowsLegacyListPage } from './WfoWorkflowsLegacyListPage';
import { WfoWorkflowsStructuredSearchListPage } from './WfoWorkflowsStructuredSearchListPage';

const MINIMUM_ORCHESTRATOR_CORE_VERSION_FOR_STRUCTURED_SEARCH = '5.8.0';

export type WfoWorkflowsListPageProps = {
  overrideDefaultTableColumns?: WfoProcessesStructuredSearchListProps['overrideDefaultTableColumns'];
};

export const WfoWorkflowsListPage = ({ overrideDefaultTableColumns }: WfoWorkflowsListPageProps) => {
  const { isSupported, isLoading } = useIsOrchestratorCoreVersionSupported(
    MINIMUM_ORCHESTRATOR_CORE_VERSION_FOR_STRUCTURED_SEARCH,
  );

  if (isLoading) {
    return <WfoLoading />;
  }

  return isSupported ?
      <WfoWorkflowsStructuredSearchListPage overrideDefaultTableColumns={overrideDefaultTableColumns} />
    : <WfoWorkflowsLegacyListPage />;
};
