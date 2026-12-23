import React from 'react';

import type { PydanticFormApiProvider } from 'pydantic-forms';

import { render } from '@testing-library/react';

import { ToastTypes } from '@/types';

import { WfoPydanticForm } from './WfoPydanticForm';

// Same approach as WfoStepForm.spec.tsx: capture the provider through the config hook.
let mockProvider: PydanticFormApiProvider;
const mockShowToastMessage = jest.fn();
const mockNotifyEngineNotRunning = jest.fn();
const mockStartProcess = jest.fn();
const mockReplace = jest.fn();

jest.mock('pydantic-forms', () => ({ PydanticForm: () => null }));
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
jest.mock('next/router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/components', () => ({ PATH_TASKS: '/tasks', PATH_WORKFLOWS: '/workflows' }));
jest.mock('@/components/WfoPydanticForm/Footer', () => ({ Footer: () => null }));
jest.mock('@/hooks', () => ({
  useShowToastMessage: () => ({ showToastMessage: mockShowToastMessage }),
  useEngineNotRunningToast: () => mockNotifyEngineNotRunning,
}));
jest.mock('@/hooks/useGetPydanticFormsConfig', () => ({
  useGetPydanticFormsConfig: (getProvider: () => PydanticFormApiProvider) => {
    mockProvider = getProvider();
    return {};
  },
}));
jest.mock('@/rtk/endpoints/forms', () => ({ useStartProcessMutation: () => [mockStartProcess] }));

const ROOT_FORBIDDEN = { loc: ['__root__'], type: 'forbidden' };

const start = (error: unknown) => {
  mockStartProcess.mockResolvedValue({ error });
  render(<WfoPydanticForm processName="create_thing" />);
  return mockProvider({ formKey: 'create_thing', requestBody: [] });
};

describe('WfoPydanticForm with a start payload from the URL', () => {
  const SUBSCRIPTION_PAYLOAD = { subscription_id: '11111111-1111-4111-8111-111111111111' };

  const renderWithPayload = () => {
    mockStartProcess.mockResolvedValue({ data: { id: 'process-1' } });
    render(<WfoPydanticForm processName="validate_thing" startProcessPayload={SUBSCRIPTION_PAYLOAD} />);
  };

  it('asks for confirmation on page load instead of starting the process', async () => {
    renderWithPayload();

    const response = await mockProvider({ formKey: 'validate_thing', requestBody: [] });

    expect(mockStartProcess).not.toHaveBeenCalled();
    expect(response).toEqual({
      form: expect.objectContaining({ type: 'object', title: 'confirmStartWorkflowTitle', properties: {} }),
      meta: { hasNext: false },
    });
  });

  it.each([
    ['the confirmation', [{}], [SUBSCRIPTION_PAYLOAD]],
    ['a later form page', [{}, { note: 'x' }], [SUBSCRIPTION_PAYLOAD, { note: 'x' }]],
  ])('starts the process after %s, without the confirmation input', async (_label, requestBody, userInputs) => {
    renderWithPayload();

    await mockProvider({ formKey: 'validate_thing', requestBody });

    expect(mockStartProcess).toHaveBeenCalledWith({ workflowName: 'validate_thing', userInputs });
  });

  it('uses the task wording for tasks', async () => {
    render(<WfoPydanticForm processName="task_thing" startProcessPayload={SUBSCRIPTION_PAYLOAD} isTask />);

    await expect(mockProvider({ formKey: 'task_thing', requestBody: [] })).resolves.toMatchObject({
      form: { title: 'confirmStartTaskTitle' },
    });
  });
});

describe('WfoPydanticForm without a start payload', () => {
  it('fetches the first form page from the API as before', async () => {
    mockStartProcess.mockResolvedValue({ error: { status: 510, data: { form: {}, meta: { hasNext: false } } } });
    render(<WfoPydanticForm processName="create_thing" />);

    await mockProvider({ formKey: 'create_thing', requestBody: [] });

    expect(mockStartProcess).toHaveBeenCalledWith({ workflowName: 'create_thing', userInputs: [] });
  });
});

describe('WfoPydanticForm on a denied start', () => {
  it('shows the API detail as toast and root error and stays on the form', async () => {
    const detail = "User is not authorized to start 'create_thing' workflow";

    await expect(start({ status: 403, data: { detail } })).resolves.toEqual({
      validation_errors: [{ ...ROOT_FORBIDDEN, msg: detail }],
    });
    expect(mockShowToastMessage).toHaveBeenCalledWith(ToastTypes.ERROR, detail, 'forbiddenTitle');
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('falls back to the translated message when the 403 body has no detail', async () => {
    await expect(start({ status: 'PARSING_ERROR', originalStatus: 403, data: '', error: 'x' })).resolves.toEqual({
      validation_errors: [{ ...ROOT_FORBIDDEN, msg: 'forbiddenFallback' }],
    });
    expect(mockShowToastMessage).toHaveBeenCalledWith(ToastTypes.ERROR, 'forbiddenFallback', 'forbiddenTitle');
  });

  it('still leaves the page on 412, unlike 403', async () => {
    await start({ status: 412, data: { detail: 'not now' } });

    expect(mockReplace).toHaveBeenCalledWith('/workflows');
  });

  it('resolves empty without a toast for other errors', async () => {
    await expect(start({ status: 500, data: {} })).resolves.toEqual({});
    expect(mockShowToastMessage).not.toHaveBeenCalled();
  });
});

describe('WfoPydanticForm when the engine is not running', () => {
  it('shows the engine-not-running popup and keeps the form, unlike a 412', async () => {
    await expect(
      start({ status: 503, data: { detail: 'Engine is locked cannot accept changes on processes at this time' } }),
    ).resolves.toEqual({
      validation_errors: [
        { loc: ['__root__'], type: 'engine_not_running', msg: 'notAllowedWhenEngineIsNotRunningMessage' },
      ],
    });

    expect(mockNotifyEngineNotRunning).toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
