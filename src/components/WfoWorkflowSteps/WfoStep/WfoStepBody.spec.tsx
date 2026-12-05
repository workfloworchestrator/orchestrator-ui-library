import React from 'react';

import { render } from '@testing-library/react';

import type { Step } from '@/types';
import { StepStatus } from '@/types';

import { CodeView } from './WfoCodeViewSelector';
import { WfoStepBody } from './WfoStepBody';

jest.mock('@/components', () => ({
  WfoJsonCodeBlock: () => null,
  WfoMonacoCodeBlock: () => null,
  WfoTableCodeBlock: () => null,
}));
jest.mock('@/hooks', () => ({ useWithOrchestratorTheme: () => ({}) }));
jest.mock('./WfoStepForm', () => ({ WfoStepForm: () => null }));
jest.mock('./useStepDetailOverride', () => ({ useStepDetailOverride: () => ({ overrideStepDetail: undefined }) }));

const renderMailStep = (message: string) => {
  const step: Step = {
    name: 'Send confirmation mail',
    status: StepStatus.COMPLETE,
    stepId: 'step-1',
    state: undefined,
    stateDelta: { confirmation_mail: { to: [], cc: [], subject: 'Subject', message } },
    started: '',
    completed: '',
    createdBy: '',
  };

  return render(
    <WfoStepBody
      step={step}
      stepContent={{}}
      hasHtmlMail
      isExpanded
      codeView={CodeView.JSON}
      isTask={false}
      userPermissions={{ retryAllowed: true, resumeAllowed: true }}
    />,
  );
};

describe('WfoStepBody confirmation mail', () => {
  it('renders the mail message as html', () => {
    const { container } = renderMailStep('<p>Dear <b>customer</b></p>');

    expect(container.querySelector('.emailMessage b')).toHaveTextContent('customer');
  });

  it('does not render event handlers from the mail message', () => {
    const { container } = renderMailStep('<img src="x" onerror="alert(1)">');

    expect(container.querySelector('.emailMessage img')).not.toHaveAttribute('onerror');
  });
});
