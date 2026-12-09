import React, { useRef } from 'react';

import { TimelineItem, WfoError, WfoLoading, WfoStepListRef, WfoWorkflowStepList } from '@/components';
import { useWfoAgentPage } from '@/components/WfoAgentChat/WfoAgentPageContext';
import { isSameId } from '@/components/WfoAgentChat/pageContext';
import { useGetDescriptionForWorkflowNameQuery, useGetProcessDetailQuery } from '@/rtk';
import { Step } from '@/types';
import { getProductNamesFromProcess } from '@/utils';

import { WfoProcessDetail } from './WfoProcessDetail';
import { WfoLayoutPreviewToggle, useNewUiPreview } from './layoutPreview';
import { convertStepsToGroupedSteps, getFailedStepIndex, mapGroupedStepsToTimelineItems } from './timelineUtils';

export type GroupedStep = {
  steps: Step[];
};

interface WfoProcessDetailPageProps {
  processId: string;
}

export const WfoProcessDetailPage = ({ processId }: WfoProcessDetailPageProps) => {
  const stepListRef = useRef<WfoStepListRef>(null);
  const { isNewUi, setNewUi, showToggle } = useNewUiPreview();

  const { data, isLoading, isError } = useGetProcessDetailQuery({
    processId,
  });
  const processDetail = data?.processes[0];

  // Published once the process has loaded: only then is it known to be a workflow or a task (and to exist). The
  // route's ID is only compared with: after a move from process A to B, A stays in `data` until B has loaded.
  useWfoAgentPage(
    processDetail && !isError && isSameId(processDetail.processId, processId) ?
      { page: processDetail.isTask ? 'task' : 'workflow', focus: { kind: 'PROCESS', id: processDetail.processId } }
    : undefined,
  );

  const { data: workflowMetadata, isError: isErrorWorkflowDescription } = useGetDescriptionForWorkflowNameQuery(
    {
      workflowName: processDetail?.workflowName ?? '',
    },
    {
      skip: processDetail === undefined,
    },
  );

  const steps = processDetail?.steps ?? [];

  const productNames = getProductNamesFromProcess(processDetail);
  const pageTitle = workflowMetadata?.description || (isErrorWorkflowDescription && processDetail?.workflowName) || '';
  const isTask = processDetail?.isTask ?? false;
  const groupedSteps: GroupedStep[] = convertStepsToGroupedSteps(steps);
  const timelineItems: TimelineItem[] = mapGroupedStepsToTimelineItems(groupedSteps);

  const hasFailureBanner = getFailedStepIndex(timelineItems, processDetail?.lastStatus) !== -1;

  // Wait for the layout choice, so a suspended step form is not mounted twice (see layoutPreview.tsx)
  if (isNewUi === undefined) return <WfoLoading />;

  return (
    <>
      {showToggle && <WfoLayoutPreviewToggle isNewUi={isNewUi} onChange={setNewUi} />}
      <WfoProcessDetail
        layout={isNewUi ? 'new' : 'current'}
        pageTitle={pageTitle}
        productNames={productNames}
        buttonsAreDisabled={isLoading || isError}
        processDetail={processDetail}
        timelineItems={timelineItems}
        traceback={processDetail?.traceback}
        onTimelineItemClick={(id: string) => stepListRef.current?.scrollToStep(id)}
        isLoading={isLoading}
        hasError={isError}
      >
        {(isError && <WfoError />)
          || (isLoading && <WfoLoading />)
          || (processDetail !== undefined && (
            <WfoWorkflowStepList
              ref={stepListRef}
              lastStatus={processDetail.lastStatus}
              processId={processDetail.processId}
              workflowName={processDetail.workflowName}
              steps={groupedSteps.flatMap((groupedStep) => groupedStep.steps)}
              // the new layout shows the traceback in the failure banner; without a banner the step list keeps its button
              traceBack={isNewUi && hasFailureBanner ? null : processDetail.traceback}
              userInputForm={processDetail.form}
              startedAt={processDetail.startedAt}
              isTask={isTask}
              userPermissions={processDetail.userPermissions}
              isCompact={isNewUi}
            />
          )) || <h1>Invalid processId</h1>}
      </WfoProcessDetail>
    </>
  );
};
