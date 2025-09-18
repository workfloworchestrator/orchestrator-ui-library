import React, { useCallback, useEffect, useMemo, useState } from 'react';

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
    useGetSubscriptionDetailQuery,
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

export type StartWorkflowPayload =
    | StartCreateWorkflowPayload
    | StartModifyWorkflowPayload;

type StartProcessPageQuery = {
    productId?: string;
    subscriptionId?: string;
} & PreselectedInput;

export interface UserInputForm {
    stepUserInput?: JSONSchema6;
    hasNext?: boolean;
}

const pydanticWorkflows: string[] = [
    'create_core_link',
    'create_fw',
    'create_ip_lir_prefix',
    'create_ip_peer_group',
    'create_ip_peer_port',
    'create_ip_sub_prefix',
    'create_ip_peer_group',
    'create_ip_peer_port',
    'create_node',
    'create_nsi_light_path',
    'create_nsistp',
    'create_optical_service',
    'create_qci_kms_node',
    'create_qci_qkd_service',
    'create_qci_qkm',
    'create_qci_qkm_link',
    'create_sn8_aggregated_service_port',
    'create_sn8_ip_bgp',
    'create_sn8_ip_static',
    'create_sn8_irb_service_port',
    'create_sn8_l2vpn',
    'create_sn8_l3vpn',
    'create_sn8_light_path',
    'create_sn8_msc',
    'create_sn8_service_port',
    'create_surf_wireless', // Doesnt remember location in 2nd step
    'migrate_service_port_to_aggsp',
    'modify_core_link_add_link',
    'modify_core_link_isis_metric',
    'modify_core_link_maintenance',
    'modify_core_link_modify_link',
    'modify_core_link_remove_link',
    'modify_fw_az',
    'modify_fw_speed',
    'modify_ip_lir_prefix',
    'modify_ip_peer_group',
    'modify_ip_peer_port',
    'modify_ip_sub_prefix',
    'modify_node',
    'modify_node_in_service',
    'modify_note',
    'modify_nsi_light_path',
    'modify_nsistp',
    'modify_optical_service',
    'modify_sn8_aggregated_service_port',
    'modify_sn8_ip_bgp',
    'modify_sn8_ip_bgp_change_port',
    'modify_sn8_ip_static',
    'modify_sn8_l2vpn',
    'modify_sn8_l3vpn',
    'modify_sn8_light_path',
    'modify_sn8_light_path_downgrade_from_redundant',
    'modify_sn8_light_path_redundant',
    'modify_sn8_light_path_upgrade_to_redundant',
    'modify_sn8_msc',
    'modify_sn8_service_port',
    'modify_sn8_service_port_move',
    'modify_sn8_service_port_port_mode',
    'modify_subscription_references',
    'modify_surf_wireless',
    'resend_email',
    'terminate_core_link',
    'terminate_fw',
    'terminate_ip_lir_prefix',
    'terminate_ip_peer',
    'terminate_ip_peer_group',
    'terminate_ip_peer_port',
    'terminate_ip_sub_prefix',
    'terminate_node',
    'terminate_nsi_light_path',
    'terminate_nsistp',
    'terminate_optical_service',
    'terminate_qci_kms_link',
    'terminate_qci_kms_node',
    'terminate_qci_qkd_service',
    'terminate_qci_qkm',
    'terminate_qci_qkm_link',
    'terminate_sn8_aggregated_service_port',
    'terminate_sn8_ip_bgp',
    'terminate_sn8_ip_static',
    'terminate_sn8_irb_service_port',
    'terminate_sn8_l2vpn',
    'terminate_sn8_l3vpn',
    'terminate_sn8_light_path',
    'terminate_sn8_msc',
    'terminate_sn8_service_port',
    'terminate_surf_wireless',
    // 'create_ip_peer', Object object
    // 'create_qci_kms_link', 500 error
    // 'modify_fw', Label problems see 8-9 ticket
    // 'modify_ip_peer', Object object
    //'modify_sn8_aggregated_service_port_move', See move core link issue in 3-9 ticker
];

const getInitialProcessPayload = ({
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

const SurfStartProcessPage = ({
    isTask,
    processName,
}: StartProcessPageProps) => {
    const t = useTranslations('processes.steps');
    const router = useRouter();
    const [hasError, setHasError] = useState<boolean>(false);
    const { theme } = useOrchestratorTheme();
    const [form, setForm] = useState<UserInputForm>({});
    const { productId, subscriptionId } = router.query as StartProcessPageQuery;

    const {
        data: subscriptionDetail,
        isLoading: isLoadingSubscriptionDetail,
        isError: isErrorSubscriptionDetail,
    } = useGetSubscriptionDetailQuery(
        {
            subscriptionId: subscriptionId || '',
        },
        { skip: !subscriptionId },
    );

    const { data: workflowMetadata, isError: isErrorWorkflowDescription } =
        useGetDescriptionForWorkflowNameQuery({
            workflowName: processName,
        });

    const [startProcess] = useStartProcessMutation();

    const startProcessPayload = useMemo(
        () =>
            getInitialProcessPayload({
                productId,
                subscriptionId,
            }),
        [productId, subscriptionId],
    );

    const { stepUserInput, hasNext } = form;

    const { getStepHeaderStyle, stepListContentBoldTextStyle } =
        useWithOrchestratorTheme(getWorkflowStepsStyles);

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

    const submit = useCallback(
        (processInput: object[]) => {
            const startProcessPromise = startProcess({
                workflowName: processName,
                userInputs: startProcessPayload
                    ? [startProcessPayload, ...processInput]
                    : [...processInput],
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
        [startProcess, processName, startProcessPayload, isTask, router],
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
        subscriptions: subscriptionDetail && {
            page: [
                {
                    product: {
                        name: subscriptionDetail.subscription.product.name,
                    },
                    description: subscriptionDetail.subscription.description,
                    subscriptionId:
                        subscriptionDetail.subscription.subscriptionId,
                },
            ],
        },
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
                            startProcessPayload={startProcessPayload}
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

const StartWorkflowPage = () => {
    const router = useRouter();
    const { workflowName } = router.query;

    if (workflowName && typeof workflowName === 'string') {
        return (
            <SurfStartProcessPage isTask={false} processName={workflowName} />
        );
    }

    return <div>Invalid arguments provided</div>;
};

export default StartWorkflowPage;
