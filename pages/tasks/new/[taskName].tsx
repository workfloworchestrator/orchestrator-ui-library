import React, { useCallback, useEffect, useState } from 'react';

import { JSONSchema6 } from 'json-schema';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiHorizontalRule,
    EuiPanel,
    EuiText,
} from '@elastic/eui';
import {
    UserInputFormWizard,
    WfoError,
    WfoLoading,
    WfoProcessDetail,
    WfoPydanticForm,
    WfoStepStatusIcon,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    getWorkflowStepsStyles,
    handlePromiseErrorWithCallback,
    useGetDescriptionForWorkflowNameQuery,
    useGetTimeLineItemsQuery,
    useOrchestratorTheme,
    useStartProcessMutation,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    EngineStatus,
    FormNotCompleteResponse,
    HttpStatus,
    PATH_TASKS,
    PATH_WORKFLOWS,
    ProcessDetail,
    ProcessStatus,
    StepStatus,
} from '@orchestrator-ui/orchestrator-ui-components';

interface StartProcessPageProps {
    isTask: boolean;
    processName: string;
}

export interface UserInputForm {
    stepUserInput?: JSONSchema6;
    hasNext?: boolean;
}

const pydanticWorkflows = [
    'task_create_az',
    'task_export_subscriptions_by_customer',
    'task_export_subscriptions_by_node',
    'task_export_surf_network_usage',
    'task_update_surf_net_txt_record',
    'task_validate_product_type',
];

const SurfStartTaskPage = ({ isTask, processName }: StartProcessPageProps) => {
    const t = useTranslations('processes.steps');
    const router = useRouter();
    const [hasError, setHasError] = useState<boolean>(false);
    const { theme } = useOrchestratorTheme();
    const [form, setForm] = useState<UserInputForm>({});

    const { data: workflowMetadata, isError: isErrorWorkflowDescription } =
        useGetDescriptionForWorkflowNameQuery({
            workflowName: processName,
        });

    const [startProcess] = useStartProcessMutation();

    const { stepUserInput, hasNext } = form;

    const { getStepHeaderStyle, stepListContentBoldTextStyle } =
        useWithOrchestratorTheme(getWorkflowStepsStyles);

    const {
        data: timeLineItems = [],
        isError: isErrorTimeLineItems,
        isLoading: isLoadingTimeLineItems,
    } = useGetTimeLineItemsQuery(processName);

    const isLoading = isLoadingTimeLineItems;
    const isError = isErrorTimeLineItems;

    if (isError) {
        if (!hasError) {
            setHasError(true);
        }
    }

    const submit = useCallback(
        (processInput: object[]) => {
            const startProcessPromise = startProcess({
                workflowName: processName,
                userInputs: [...processInput],
            })
                .unwrap()
                .then(
                    (process) => {
                        if (process.id) {
                            const basePath = isTask
                                ? PATH_TASKS
                                : PATH_WORKFLOWS;
                            router.replace(`${basePath}/${process.id}`);
                        }
                    },
                    // Reject handler
                    (e) => {
                        throw e;
                    },
                )
                .catch((error) => {
                    if (error?.status !== HttpStatus.FormNotComplete) {
                        if (error?.status === HttpStatus.BadRequest) {
                            // Rethrow the error so userInputForm can catch it and display validation errors
                            throw error;
                        }
                        console.error(error);
                        setHasError(true);
                    } else {
                        throw error;
                    }
                });

            // Catch a 503: Service unavailable error indicating the engine is down. This rethrows other errors
            // if it's not 503 so we can catch the special 510 error in the catchErrorStatus call in the useEffect hook
            return handlePromiseErrorWithCallback<EngineStatus>(
                startProcessPromise,
                HttpStatus.ServiceUnavailable,
                (json) => {
                    // TODO: Use the toastMessage hook to display an engine down error message
                    console.error('engine down!!!', json);
                    router.push(PATH_WORKFLOWS);
                },
            );
        },
        [startProcess, processName, isTask, router],
    );

    useEffect(() => {
        if (processName && !pydanticWorkflows.includes(processName)) {
            const clientResultCallback = (json: FormNotCompleteResponse) => {
                setForm({
                    stepUserInput: json.form,
                    hasNext: json.meta?.hasNext ?? false,
                });
            };
            handlePromiseErrorWithCallback<FormNotCompleteResponse>(
                submit([]),
                HttpStatus.FormNotComplete,
                clientResultCallback,
            );
            return () => {
                setForm({});
            };
        }
    }, [submit, processName]);

    const processDetail: Partial<ProcessDetail> = {
        lastStatus: ProcessStatus.CREATE,
        lastStep: StepStatus.FORM,
        workflowName: processName,
        createdBy: '-',
        subscriptions: undefined,
    };

    const pageTitle =
        workflowMetadata?.description ||
        (isErrorWorkflowDescription && processDetail?.workflowName) ||
        '';

    return (
        <WfoProcessDetail
            pageTitle={pageTitle}
            productNames={''}
            buttonsAreDisabled={true}
            processDetail={processDetail}
            timelineItems={timeLineItems}
            isLoading={isLoading}
        >
            <EuiPanel css={{ marginTop: theme.base * 3 }}>
                <EuiFlexGroup css={getStepHeaderStyle(false)}>
                    <WfoStepStatusIcon stepStatus={StepStatus.FORM} />

                    <EuiFlexItem grow={0}>
                        <EuiText css={stepListContentBoldTextStyle}>
                            {t('userInput')}
                        </EuiText>
                        <EuiText>
                            {t(
                                isTask
                                    ? 'submitTaskFormLabel'
                                    : 'submitWorkflowFormLabel',
                            )}
                        </EuiText>
                    </EuiFlexItem>
                </EuiFlexGroup>
                <EuiHorizontalRule />
                {(hasError && <WfoError />) ||
                    (processName && pydanticWorkflows.includes(processName) && (
                        <WfoPydanticForm
                            processName={processName}
                            isTask={isTask}
                        />
                    )) ||
                    (stepUserInput && (
                        <UserInputFormWizard
                            stepUserInput={stepUserInput}
                            stepSubmit={submit}
                            cancel={() =>
                                router.push(
                                    isTask ? PATH_TASKS : PATH_WORKFLOWS,
                                )
                            }
                            hasNext={hasNext}
                            isTask={isTask}
                        />
                    )) || <WfoLoading />}
            </EuiPanel>
        </WfoProcessDetail>
    );
};

const StartTaskPage = () => {
    const router = useRouter();
    const { taskName } = router.query;

    if (taskName && typeof taskName === 'string') {
        return <SurfStartTaskPage isTask={true} processName={taskName} />;
    }

    return <div>Invalid arguments provided</div>;
};

export default StartTaskPage;
