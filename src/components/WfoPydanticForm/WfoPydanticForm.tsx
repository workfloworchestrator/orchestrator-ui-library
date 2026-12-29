import React, { useCallback, useMemo } from 'react';

import _ from 'lodash';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import type { PydanticComponentMatcher, PydanticFormApiProvider, PydanticFormConfig } from 'pydantic-forms';
import { PydanticForm } from 'pydantic-forms';

import { PATH_TASKS, PATH_WORKFLOWS } from '@/components';
import { Footer } from '@/components/WfoPydanticForm/Footer';
import { useEngineNotRunningToast, useShowToastMessage } from '@/hooks';
import { useGetPydanticFormsConfig } from '@/hooks/useGetPydanticFormsConfig';
import { StartWorkflowPayload } from '@/pages/processes/WfoStartProcessPage';
import { HttpStatus, getErrorDetail, isFetchBaseForbiddenError, isFetchBaseQueryError, isRecord } from '@/rtk';
import { useStartProcessMutation } from '@/rtk/endpoints/forms';
import { ToastTypes } from '@/types';

interface WfoPydanticFormProps {
  processName: string;
  startProcessPayload?: StartWorkflowPayload;
  isTask?: boolean;
  /** Replaces the default header, row and/or footer renderers */
  renderers?: Pick<PydanticFormConfig, 'headerRenderer' | 'rowRenderer' | 'footerRenderer'>;
  /** Matchers checked before the default ones, but after the app's own (first match wins). Pass a stable array. */
  componentOverrides?: PydanticComponentMatcher[];
}

interface StartProcessResponse {
  id: string;
}

export const WfoPydanticForm = ({
  processName,
  startProcessPayload,
  isTask,
  renderers,
  componentOverrides,
}: WfoPydanticFormProps) => {
  const generateFormId = useMemo(() => {
    return `${JSON.stringify(startProcessPayload)}`;
  }, [startProcessPayload]);

  const [startProcess] = useStartProcessMutation();
  const router = useRouter();
  const t = useTranslations('pydanticForms.userInputForm');
  const tErrors = useTranslations('errors');
  const { showToastMessage } = useShowToastMessage();
  const notifyEngineNotRunning = useEngineNotRunningToast();

  const onSuccess = useCallback(
    (_fieldValues: object, req: object) => {
      const request = req as {
        status: HttpStatus;
        data: StartProcessResponse;
      };
      if (request?.data?.id) {
        const pfBasePath = isTask ? PATH_TASKS : PATH_WORKFLOWS;
        router.replace(`${pfBasePath}/${request.data.id}`);
      }
    },
    [isTask, router],
  );

  const getPydanticFormProvider = useCallback(() => {
    const pydanticFormProvider: PydanticFormApiProvider = async ({ requestBody = [], formKey }) => {
      const hasUrlPayload = !_.isEmpty(startProcessPayload);

      // Values from the URL can complete a workflow's first form, and the first request would then start the
      // process on page load. Ask for confirmation locally first; the process starts only after the user submits.
      if (hasUrlPayload && requestBody.length === 0) {
        return {
          form: {
            type: 'object',
            title: isTask ? t('confirmStartTaskTitle') : t('confirmStartWorkflowTitle'),
            properties: {},
          },
          meta: { hasNext: false },
        };
      }

      // The first entry holds the (empty) values of the local confirmation page.
      const userInputs = hasUrlPayload ? [{ ...startProcessPayload }, ...requestBody.slice(1)] : [...requestBody];

      const response = startProcess({
        workflowName: formKey,
        userInputs,
      });
      return response
        .then(({ error, data }) => {
          return new Promise<Record<string, unknown>>((resolve) => {
            if (isFetchBaseForbiddenError(error)) {
              const msg = getErrorDetail(error) || t('forbiddenFallback');
              showToastMessage(ToastTypes.ERROR, msg, t('forbiddenTitle'));
              resolve({ validation_errors: [{ loc: ['__root__'], msg, type: 'forbidden' }] });
            } else if (isFetchBaseQueryError(error) && isRecord(error.data)) {
              if (error.status === HttpStatus.FormNotComplete) {
                resolve(error.data);
              } else if (error.status === HttpStatus.BadRequest) {
                resolve({
                  ...error.data,
                  status: error.status,
                });
              } else if (error.status === HttpStatus.PreconditionFailed) {
                const detail = getErrorDetail(error);
                showToastMessage(
                  ToastTypes.ERROR,
                  detail || t('preconditionFailedFallback'),
                  t('preconditionFailedTitle'),
                );
                router.replace(isTask ? PATH_TASKS : PATH_WORKFLOWS);
                resolve({
                  validation_errors: [
                    {
                      loc: ['__root__'],
                      msg: detail || t('preconditionFailedFallback'),
                      type: 'precondition_failed',
                    },
                  ],
                });
              } else if (error.status === HttpStatus.ServiceUnavailable) {
                // The workflow engine is paused: keep the user on this page with the input they typed.
                const msg = tErrors('notAllowedWhenEngineIsNotRunningMessage');
                notifyEngineNotRunning();
                resolve({
                  validation_errors: [{ loc: ['__root__'], msg, type: 'engine_not_running' }],
                });
              }
            } else if (data) {
              resolve({
                data,
                status: HttpStatus.Created,
              });
            }

            resolve({});
          });
        })
        .catch((error) => {
          return new Promise<Record<string, object>>((resolve, reject) => {
            if (error.status === HttpStatus.FormNotComplete) {
              resolve(error.data);
            }
            reject(error);
          });
        });
    };

    return pydanticFormProvider;
  }, [startProcess, startProcessPayload, t, tErrors, notifyEngineNotRunning, showToastMessage, router, isTask]);

  const config = useGetPydanticFormsConfig(getPydanticFormProvider, (props) => <Footer {...props} isTask={isTask} />);

  const baseExtender = config.componentMatcherExtender;
  const componentMatcherExtender = useCallback<NonNullable<PydanticFormConfig['componentMatcherExtender']>>(
    (matchers) => {
      const withOverrides = componentOverrides ? [...componentOverrides, ...matchers] : matchers;
      return baseExtender ? baseExtender(withOverrides) : withOverrides;
    },
    [baseExtender, componentOverrides],
  );

  const handleCancel = useCallback(() => {
    const pfBasePath = isTask ? PATH_TASKS : PATH_WORKFLOWS;
    router.replace(pfBasePath);
  }, [isTask, router]);

  return (
    <PydanticForm
      formKey={processName}
      formId={generateFormId}
      onSuccess={onSuccess}
      onCancel={handleCancel}
      config={{ ...config, ...renderers, componentMatcherExtender }}
    />
  );
};
