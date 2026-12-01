import React, { Ref, useImperativeHandle, useRef } from 'react';

import { getPageTemplateStyles } from '@/components/WfoPageTemplate/WfoPageTemplate/styles';
import { getTimelineStyles } from '@/components/WfoTimeline/styles';
import { useContentRef, useWithOrchestratorTheme } from '@/hooks';
import { FormUserPermissions } from '@/types/forms';

import { WfoStep } from '../WfoStep';
import { getWorkflowStepsStyles } from '../styles';
import { StepListItem } from './../WfoWorkflowStepList';

export type WfoStepListRef = {
  scrollToStep: (stepId: string) => void;
};

export type WfoStepListProps = {
  stepListItems: StepListItem[];
  showHiddenKeys: boolean;
  hideMinimalStepNames?: boolean;
  onToggleExpandStepListItem: (stepListItem: StepListItem, canExpandToHigh: boolean) => void;
  onTriggerExpandStepListItem: (stepListItem: StepListItem) => void;
  isTask: boolean;
  processId: string;
  workflowName?: string;
  userPermissions: FormUserPermissions;
};

export const WfoStepList = React.forwardRef(
  (
    {
      stepListItems,
      showHiddenKeys,
      hideMinimalStepNames = false,
      onToggleExpandStepListItem,
      onTriggerExpandStepListItem,
      isTask,
      processId,
      workflowName,
      userPermissions,
    }: WfoStepListProps,
    reference: Ref<WfoStepListRef>,
  ) => {
    const { NAVIGATION_HEIGHT } = useWithOrchestratorTheme(getPageTemplateStyles);
    const { TIMELINE_HEIGHT, TIMELINE_OUTLINE_WIDTH } = useWithOrchestratorTheme(getTimelineStyles);
    const { SPACE_BETWEEN_STEPS, stepSpacerStyle } = useWithOrchestratorTheme(getWorkflowStepsStyles);
    const scrollOffset = NAVIGATION_HEIGHT + TIMELINE_HEIGHT + TIMELINE_OUTLINE_WIDTH + SPACE_BETWEEN_STEPS;

    const stepReferences = useRef(new Map<string, HTMLDivElement>());

    const { contentRef } = useContentRef();

    useImperativeHandle(reference, () => ({
      scrollToStep: async (stepId: string) => {
        // Applied a promise construction to wait for the browser to expand the step before scrolling
        try {
          await new Promise((resolve, reject) => {
            const foundStepListItem = stepListItems.find((value) => value.step.stepId === stepId);

            if (!foundStepListItem) {
              return reject(undefined);
            }

            return resolve(onTriggerExpandStepListItem(foundStepListItem));
          });

          const targetStepReference = stepReferences.current.get(stepId);

          if (targetStepReference) {
            const { top } = targetStepReference.getBoundingClientRect();
            // A page with a taller sticky header sets --wfo-step-scroll-offset (px from the top of the screen)
            const pageScrollOffset = parseFloat(
              getComputedStyle(targetStepReference).getPropertyValue('--wfo-step-scroll-offset'),
            );
            contentRef?.current?.scrollBy({
              top: top - (pageScrollOffset || scrollOffset),
              behavior: 'smooth',
            });
          }
        } catch {
          console.error('Error scrolling to step with stepId ', stepId);
        }
      },
    }));

    const getReferenceCallbackForStepId = (stepId: string) => (node: HTMLDivElement | null) => {
      if (node) {
        stepReferences.current.set(stepId, node);
      } else if (stepId && stepReferences.current.has(stepId)) {
        stepReferences.current.delete(stepId);
      }
    };

    return (
      <>
        {stepListItems.map((stepListItem, index) => (
          <div key={`step-${index}`}>
            {index !== 0 && <div css={stepSpacerStyle} />}
            <WfoStep
              ref={getReferenceCallbackForStepId(stepListItem.step.stepId)}
              onToggleStepDetail={(canExpandToHigh) => onToggleExpandStepListItem(stepListItem, canExpandToHigh)}
              stepListItem={stepListItem}
              previousCreatedBy={stepListItems[index - 1]?.step.createdBy}
              startedAt={stepListItem.step.started}
              completedAt={stepListItem.step.completed}
              showHiddenKeys={showHiddenKeys}
              hideMinimalStepName={hideMinimalStepNames}
              isStartStep={index === 0}
              isTask={isTask}
              processId={processId}
              workflowName={workflowName}
              userPermissions={userPermissions}
            />
          </div>
        ))}
      </>
    );
  },
);
WfoStepList.displayName = 'WfoStepList';
