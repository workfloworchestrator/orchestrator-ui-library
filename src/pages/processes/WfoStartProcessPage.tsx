import React, { useMemo, useState } from 'react';

import { JSONSchema6 } from 'json-schema';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiFlexGroup, EuiFlexItem, EuiHorizontalRule, EuiPanel, EuiText } from '@elastic/eui';

import { WfoError, WfoPageWithUserGuide } from '@/components';
import { WfoAskAgentButton } from '@/components/WfoAgentChat/WfoAskAgentButton';
import { WfoPydanticForm } from '@/components/WfoPydanticForm';
import { WfoStepStatusIcon } from '@/components/WfoWorkflowSteps';
import { getWorkflowStepsStyles } from '@/components/WfoWorkflowSteps/styles';
import { useOrchestratorTheme, useWithOrchestratorTheme } from '@/hooks';
import { useGetDescriptionForWorkflowNameQuery, useGetTimeLineItemsQuery } from '@/rtk';
import { useGetSubscriptionDetailQuery } from '@/rtk';
import { ProcessDetail, ProcessStatus, StepStatus } from '@/types';

import { WfoProcessDetail } from './WfoProcessDetail';
import { WfoStartProcessPageBeta } from './WfoStartProcessPageBeta';
import { WfoLayoutPreviewToggle, useNewUiPreview } from './layoutPreview';
import { useWfoAgentStartForm } from './useWfoAgentStartForm';

type PreselectedInput = {
  prefix?: string;
  prefixlen?: string;
};

type StartCreateWorkflowPayload = {
  product: string;
} & PreselectedInput;

type StartModifyWorkflowPayload = {
  subscription_id: string;
};

export type StartWorkflowPayload = StartCreateWorkflowPayload | StartModifyWorkflowPayload;

type StartProcessPageQuery = {
  productId?: string;
  subscriptionId?: string;
} & PreselectedInput;

interface WfoStartProcessPageProps {
  processName: string;
  isTask?: boolean;
}

export interface UserInputForm {
  stepUserInput?: JSONSchema6;
  hasNext?: boolean;
}

export const getInitialProcessPayload = ({
  productId,
  subscriptionId,
}: StartProcessPageQuery): StartWorkflowPayload | undefined => {
  if (subscriptionId) {
    return {
      subscription_id: subscriptionId,
    };
  } else if (productId) {
    return {
      product: productId,
    };
  }
  return undefined;
};

const WfoStartProcessPageCurrent = ({ processName, isTask = false }: WfoStartProcessPageProps) => {
  const t = useTranslations('processes.steps');
  const router = useRouter();
  const [hasError, setHasError] = useState<boolean>(false);
  const { theme } = useOrchestratorTheme();
  const { productId, subscriptionId } = router.query as StartProcessPageQuery;

  const {
    data: subscriptionDetail,
    isLoading: isLoadingSubscriptionDetail,
    isFetching: isFetchingSubscriptionDetail,
    isError: isErrorSubscriptionDetail,
  } = useGetSubscriptionDetailQuery(
    {
      subscriptionId: subscriptionId || '',
    },
    { skip: !subscriptionId },
  );

  const { data: workflowMetadata, isError: isErrorWorkflowDescription } = useGetDescriptionForWorkflowNameQuery({
    workflowName: processName,
  });

  const startProcessPayload = useMemo(
    () =>
      getInitialProcessPayload({
        productId,
        subscriptionId,
      }),
    [productId, subscriptionId],
  );

  const { getStepHeaderStyle, stepListContentBoldTextStyle } = useWithOrchestratorTheme(getWorkflowStepsStyles);

  const {
    data: timeLineItems = [],
    isError: isErrorTimeLineItems,
    isLoading: isLoadingTimeLineItems,
  } = useGetTimeLineItemsQuery(processName);

  const isLoading = isLoadingSubscriptionDetail || isLoadingTimeLineItems;
  const isError = isErrorSubscriptionDetail || isErrorTimeLineItems;

  if (isError) {
    if (!hasError) {
      setHasError(true);
    }
  }

  useWfoAgentStartForm({
    isTask,
    workflowName: workflowMetadata?.name,
    subscriptionId: subscriptionDetail?.subscription.subscriptionId,
    isSubscriptionSettled: !isFetchingSubscriptionDetail && !hasError && !isError,
  });

  const processDetail: Partial<ProcessDetail> = {
    lastStatus: ProcessStatus.CREATE,
    lastStep: StepStatus.FORM,
    workflowName: processName,
    createdBy: '-',
    subscriptions: subscriptionDetail && {
      page: [
        {
          product: {
            name: subscriptionDetail.subscription.product.name,
          },
          description: subscriptionDetail.subscription.description,
          subscriptionId: subscriptionDetail.subscription.subscriptionId,
        },
      ],
    },
  };

  const pageTitle = workflowMetadata?.description || (isErrorWorkflowDescription && processDetail?.workflowName) || '';

  return (
    <WfoProcessDetail
      pageTitle={pageTitle}
      productNames={''}
      buttonsAreDisabled={true}
      processDetail={processDetail}
      timelineItems={timeLineItems}
      isLoading={isLoading}
    >
      <WfoPageWithUserGuide workflowName={processName}>
        <EuiPanel hasBorder={false} css={{ backgroundColor: theme.colors.backgroundBaseNeutral }}>
          <EuiFlexGroup gutterSize="none" css={getStepHeaderStyle(false)}>
            <WfoStepStatusIcon stepStatus={StepStatus.FORM} />
            <EuiFlexItem grow={0}>
              <EuiText size="m" css={stepListContentBoldTextStyle}>
                {t('userInput')}
              </EuiText>
              <EuiText size="m">{t(isTask ? 'submitTaskFormLabel' : 'submitWorkflowFormLabel')}</EuiText>
            </EuiFlexItem>
            <EuiFlexItem />
            <WfoAskAgentButton textKey="fillForm" isFlexItem />
          </EuiFlexGroup>
          <EuiHorizontalRule />
          {(hasError && <WfoError />) || (
            <WfoPydanticForm processName={processName} startProcessPayload={startProcessPayload} isTask={isTask} />
          )}
        </EuiPanel>
      </WfoPageWithUserGuide>
    </WfoProcessDetail>
  );
};

export const WfoStartProcessPage = (props: WfoStartProcessPageProps) => {
  const { isNewUi, setNewUi, showToggle } = useNewUiPreview();
  return (
    <>
      {showToggle && <WfoLayoutPreviewToggle isNewUi={isNewUi} onChange={setNewUi} />}
      {/* key: switching to another workflow keeps this page mounted, so reset its step list */}
      {isNewUi === true && <WfoStartProcessPageBeta key={props.processName} {...props} />}
      {isNewUi === false && <WfoStartProcessPageCurrent {...props} />}
    </>
  );
};
