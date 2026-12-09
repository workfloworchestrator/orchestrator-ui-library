import React from 'react';

import '@testing-library/jest-dom';
import { render } from '@testing-library/react';

import { WfoAgentPageProvider, useWfoAgentPageState } from '@/components/WfoAgentChat/WfoAgentPageContext';

import { useWfoAgentStartForm } from './useWfoAgentStartForm';

jest.mock('@/hooks', () => ({ useGetOrchestratorConfig: () => ({}) }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

const SUBSCRIPTION_A = '0b6e8c4e-6f3f-4a8b-9d8e-0b1a2c3d4e5f';
const SUBSCRIPTION_B = 'c2a4e7d1-2b3c-4d5e-8f90-a1b2c3d4e5f6';

type Props = Parameters<typeof useWfoAgentStartForm>[0];

let published: unknown;

const StartForm = (props: Props) => {
  useWfoAgentStartForm(props);
  return null;
};
const Published = () => {
  const { context } = useWfoAgentPageState();
  published = context[0] && JSON.parse(context[0].value);
  return null;
};

const publishedFor = (props: Partial<Props>) => {
  render(
    <WfoAgentPageProvider>
      <StartForm
        isTask={false}
        workflowName="modify_note"
        loadedWorkflowName="modify_note"
        subscriptionId={undefined}
        loadedSubscriptionId={undefined}
        hasError={false}
        {...props}
      />
      <Published />
    </WfoAgentPageProvider>,
  );
  return published;
};

describe('useWfoAgentStartForm', () => {
  it('publishes the loaded workflow and subscription when they are the ones asked for', () => {
    expect(
      publishedFor({ subscriptionId: SUBSCRIPTION_A.toUpperCase(), loadedSubscriptionId: SUBSCRIPTION_A }),
    ).toEqual({ v: 1, page: 'new_workflow', form: { workflow: 'modify_note', subscriptionId: SUBSCRIPTION_A } });
  });

  it('publishes a task form without a subscription', () => {
    expect(publishedFor({ isTask: true, workflowName: 'task_clean_up', loadedWorkflowName: 'task_clean_up' })).toEqual({
      v: 1,
      page: 'new_task',
      form: { workflow: 'task_clean_up' },
    });
  });

  it.each<[string, Partial<Props>]>([
    ['the workflow has not loaded', { loadedWorkflowName: undefined }],
    ["another workflow's result is still on hand", { workflowName: 'terminate_note' }],
    ['the subscription has not loaded', { subscriptionId: SUBSCRIPTION_B }],
    [
      "the previous subscription's result is still on hand",
      { subscriptionId: SUBSCRIPTION_B, loadedSubscriptionId: SUBSCRIPTION_A },
    ],
    ['loading failed', { subscriptionId: SUBSCRIPTION_A, loadedSubscriptionId: SUBSCRIPTION_A, hasError: true }],
  ])('publishes only the page kind when %s', (_, props) => {
    expect(publishedFor(props)).toEqual({ v: 1, page: 'new_workflow' });
  });

  it('does not publish a subscription the page did not ask for', () => {
    expect(publishedFor({ loadedSubscriptionId: SUBSCRIPTION_A })).toEqual({
      v: 1,
      page: 'new_workflow',
      form: { workflow: 'modify_note' },
    });
  });
});
