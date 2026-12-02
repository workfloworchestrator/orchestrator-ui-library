import React from 'react';

import { WfoError } from '@/components/WfoError';
import { WfoLoading } from '@/components/WfoLoading';
import { useGetSchedulesForWorkflow } from '@/hooks';

import { WfoScheduledTasksBadges } from './WfoScheduledTasksBadges';

export const WfoScheduledTasksBadgesContainer = ({ workflowId }: { workflowId: string }) => {
  const { workflowSchedules, isFetching, isError } = useGetSchedulesForWorkflow(workflowId);

  if (isFetching) {
    return <WfoLoading />;
  }

  if (isError) {
    return <WfoError />;
  }

  return <WfoScheduledTasksBadges workflowSchedules={workflowSchedules} />;
};
