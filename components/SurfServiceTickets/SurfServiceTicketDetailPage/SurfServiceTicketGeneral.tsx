import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiButton,
    EuiButtonIcon,
    EuiFlexGroup,
    EuiFlexItem,
    EuiLink,
    EuiLoadingSpinner,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    WfoPencilCompact,
    toOptionalArrayEntry,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    ToastTypes,
    WfoBadge,
    WfoInformationModal,
    WfoKeyValueTableDataType,
    WfoStatistic,
    formatDate,
    useOrchestratorTheme,
    useShowToastMessage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import { SurfServiceTicketStatusBadge } from '@/components/SurfBadges/SurfServiceTicketStatusBadge';
import { SurfTwoColumnKeyValueBlock } from '@/components/SurfKeyValueBlocks';
import { SurfBackgroundJobLogs } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfBackgroundJobLogs';
import { SurfImpactOverrideModal } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfImpactOverrideModal';
import { acceptImpactEnabledValues } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { useGetSurfConfig } from '@/contexts';
import { useGetAppSettingsQuery } from '@/rtk/endpoints/appSettings';
import { useAcceptImpactMutation } from '@/rtk/endpoints/ticketDetail';
import {
    ImpactNotificationLevel,
    InformedCustomersWithIndex,
    ServiceTicketType,
    ServiceTicketWithDetails,
} from '@/types';
import { getJiraTicketUrl } from '@/utils';

import { SurfImpactTable } from './SurfImpactTable';

interface WfoSubscriptionGeneralProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    informCustomersWithIndex: InformedCustomersWithIndex[];
}

export const SurfServiceTicketGeneral = ({
    serviceTicketDetail,
    informCustomersWithIndex,
}: WfoSubscriptionGeneralProps) => {
    const t = useTranslations('cim.serviceTickets.detail.tabDetails.general');
    const tServiceDomains = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.impactedServiceDomainLabels',
    );
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const { jiraAppBaseUrl } = useGetSurfConfig();
    const [defaultSendingLevelModalIsOpen, setDefaultSendingLevelModalIsOpen] =
        useState(false);
    const customersToInform = serviceTicketDetail.customers_to_inform.length;
    const { data: cimSettings } = useGetAppSettingsQuery();
    const defaultSendingLevel = cimSettings
        ? cimSettings.defaultSendingLevel
        : ImpactNotificationLevel.NEVER;
    const [acceptImpact, { isLoading }] = useAcceptImpactMutation();
    const { showToastMessage } = useShowToastMessage();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [overrideModalIsOpen, setOverrideModalIsOpen] = useState(false);

    const enableImpactButtons =
        !acceptImpactEnabledValues.includes(
            serviceTicketDetail.process_state,
        ) || serviceTicketDetail.impacted_objects.length <= 0;

    const isAllSelected =
        selectedIds.size === serviceTicketDetail.impacted_objects.length;

    const selectAll = () => {
        const allIds = serviceTicketDetail.impacted_objects.map(
            (impactedObject) => impactedObject.subscription_id,
        );
        if (isAllSelected) {
            setSelectedIds(new Set<string>());
        } else {
            setSelectedIds(new Set(allIds));
        }
    };

    const handleAcceptImpact = () => {
        acceptImpact({ serviceTicketId: serviceTicketDetail._id })
            .unwrap()
            .then(() => {
                showToastMessage(
                    ToastTypes.SUCCESS,
                    t('impactAccepted'),
                    t('success'),
                );
            })
            .catch((err) => {
                showToastMessage(
                    ToastTypes.ERROR,
                    t('failedToAcceptImpact'),
                    t('error'),
                );
                console.error(err);
            });
    };

    const keyValuesLeft: WfoKeyValueTableDataType[] = [
        {
            key: t('serviceTicketTitle'),
            value: serviceTicketDetail.title_nl,
            textToCopy: serviceTicketDetail.title_nl,
        },
        {
            key: t('jiraTicketId'),
            value: (
                <EuiLink
                    target="_blank"
                    href={getJiraTicketUrl(
                        jiraAppBaseUrl,
                        serviceTicketDetail.jira_ticket_id,
                    )}
                >
                    {serviceTicketDetail.jira_ticket_id}
                </EuiLink>
            ),
        },
        ...toOptionalArrayEntry(
            {
                key: t('imsPlannedWork'),
                value: serviceTicketDetail.ims_pw_id ?? '-',
            },
            serviceTicketDetail.type === ServiceTicketType.INCIDENT ||
                serviceTicketDetail.type === ServiceTicketType.PLANNED_WORK,
        ),
        {
            key: t('type'),
            value: serviceTicketDetail.type,
        },
        ...toOptionalArrayEntry(
            {
                key: t('impactedObjectSource'),
                value: serviceTicketDetail.impacted_object_source,
            },
            !!serviceTicketDetail.impacted_object_source,
        ),
        ...toOptionalArrayEntry(
            {
                key: t('impactedServiceDomains'),
                value:
                    serviceTicketDetail.product_type_selection?.impacted_services
                        ?.map((domain) => tServiceDomains(domain))
                        .join(', ') ?? '-',
            },
            !!(
                serviceTicketDetail.product_type_selection?.impacted_services &&
                serviceTicketDetail.product_type_selection.impacted_services
                    .length > 0
            ),
        ),
        ...toOptionalArrayEntry(
            {
                key: t('impactedProductTags'),
                value:
                    serviceTicketDetail.impacted_product_tags?.join(', ') ??
                    '-',
            },
            !!(
                serviceTicketDetail.impacted_product_tags &&
                serviceTicketDetail.impacted_product_tags.length > 0
            ),
        ),
        ...toOptionalArrayEntry(
            {
                key: t('expectedImpact'),
                value:
                    serviceTicketDetail.product_type_selection
                        ?.expected_impact ?? '-',
            },
            !!serviceTicketDetail.product_type_selection?.expected_impact,
        ),
        ...toOptionalArrayEntry(
            {
                key: t('priority'),
                value: serviceTicketDetail.priority ?? '-',
            },
            serviceTicketDetail.type === ServiceTicketType.INCIDENT ||
                serviceTicketDetail.type === ServiceTicketType.MAJOR_DISRUPTION,
        ),
        {
            key: t('processState'),
            value: (
                <SurfServiceTicketStatusBadge
                    serviceTicketState={serviceTicketDetail.process_state}
                />
            ),
        },
        {
            key: t('defaultSendingLevel'),
            value: (
                <>
                    <SurfImpactLevelBadge
                        impactedObjectImpact={defaultSendingLevel}
                        size={'xs'}
                    />
                    <EuiButtonIcon
                        onClick={() => setDefaultSendingLevelModalIsOpen(true)}
                        iconSize={'l'}
                        iconType={'info'}
                        style={{ marginLeft: theme.size.xxs }}
                        aria-label={t('defaultSendingLevelModalTitle')}
                    />
                </>
            ),
        },
        {
            key: t('customersToInform'),
            value: (
                <WfoBadge
                    textColor={
                        customersToInform > 0
                            ? theme.colors.primaryText
                            : theme.colors.dangerText
                    }
                    color={
                        customersToInform > 0
                            ? toSecondaryColor(theme.colors.primary)
                            : toSecondaryColor(theme.colors.danger)
                    }
                >
                    <EuiText
                        size="m"
                        css={{ fontWeight: theme.font.weight.semiBold }}
                    >
                        {customersToInform}
                    </EuiText>
                </WfoBadge>
            ),
        },
    ];

    const keyValuesRight: WfoKeyValueTableDataType[] = [
        {
            key: t('startDate'),
            value: serviceTicketDetail.start_date
                ? formatDate(serviceTicketDetail.start_date)
                : '-',
        },
        {
            key: t('endDate'),
            value: serviceTicketDetail.end_date
                ? formatDate(serviceTicketDetail.end_date)
                : '-',
        },
        {
            key: t('openedBy'),
            value: serviceTicketDetail.opened_by,
        },
        {
            key: t('createDate'),
            value: formatDate(serviceTicketDetail.create_date),
        },
        {
            key: t('lastUpdateTime'),
            value: formatDate(serviceTicketDetail.last_update_time),
        },

        {
            key: t('activeBackgroundJobs'),
            value: serviceTicketDetail.transition_action ? (
                <WfoBadge
                    textColor={theme.colors.successText}
                    color={toSecondaryColor(theme.colors.success)}
                >
                    <EuiFlexGroup gutterSize={'s'} alignItems={'center'}>
                        {serviceTicketDetail.transition_action}
                        <EuiLoadingSpinner size="s" />
                    </EuiFlexGroup>
                </WfoBadge>
            ) : (
                '-'
            ),
        },
        {
            key: t('backgroundJobLogs'),
            value: (
                <SurfBackgroundJobLogs
                    backgroundLogs={serviceTicketDetail.background_logs}
                />
            ),
        },
    ];

    return (
        cimSettings && (
            <>
                <SurfTwoColumnKeyValueBlock
                    title={t('title')}
                    keyValuesLeft={keyValuesLeft}
                    keyValuesRight={keyValuesRight}
                />
                {defaultSendingLevelModalIsOpen && (
                    <WfoInformationModal
                        title={t('defaultSendingLevelModalTitle')}
                        onClose={() => setDefaultSendingLevelModalIsOpen(false)}
                    >
                        <EuiText size="m">
                            <p>{t('defaultSendingLevelModalText')}</p>
                        </EuiText>
                    </WfoInformationModal>
                )}

                {!serviceTicketDetail.transition_action &&
                serviceTicketDetail.impacted_objects.length > 0 &&
                customersToInform <= 0 ? (
                    <>
                        <EuiSpacer size={'m'} />

                        <EuiFlexGroup
                            justifyContent={'spaceBetween'}
                            alignItems={'center'}
                        >
                            <EuiFlexItem grow={7}>
                                <EuiFlexGroup gutterSize={'s'}>
                                    <EuiFlexItem
                                        grow={false}
                                        style={{ paddingRight: theme.size.xxl }}
                                    >
                                        <EuiText
                                            size="m"
                                            grow={false}
                                            css={{
                                                fontWeight:
                                                    theme.font.weight.semiBold,
                                                color: theme.colors.dangerText,
                                            }}
                                        >
                                            {t('infoOnTicketWithNoCustomers')}
                                        </EuiText>
                                    </EuiFlexItem>
                                </EuiFlexGroup>
                            </EuiFlexItem>
                        </EuiFlexGroup>
                    </>
                ) : (
                    <></>
                )}

                <EuiSpacer size={'xxl'} />
                {serviceTicketDetail.type !==
                    ServiceTicketType.MAJOR_DISRUPTION && (
                    <>
                        <EuiFlexGroup
                            justifyContent={'spaceBetween'}
                            alignItems={'center'}
                            gutterSize="s"
                        >
                            <EuiFlexItem grow={7}>
                                <EuiFlexGroup gutterSize={'s'}>
                                    <EuiFlexItem grow={false}>
                                        <WfoStatistic
                                            color={theme.colors.primaryText}
                                        />
                                    </EuiFlexItem>
                                    <EuiFlexItem
                                        grow={false}
                                        style={{ paddingRight: theme.size.xxl }}
                                    >
                                        <EuiText
                                            size="m"
                                            grow={false}
                                            css={{
                                                fontWeight:
                                                    theme.font.weight.semiBold,
                                            }}
                                        >
                                            {t('impactOnSubscriptions')}
                                        </EuiText>
                                    </EuiFlexItem>
                                </EuiFlexGroup>
                            </EuiFlexItem>
                            <EuiFlexItem grow={1}>
                                <EuiFlexGroup gutterSize={'s'}>
                                    <EuiButton
                                        size={'s'}
                                        onClick={selectAll}
                                        iconType={
                                            isAllSelected ? 'cross' : 'grid'
                                        }
                                        isDisabled={enableImpactButtons}
                                        isLoading={isLoading}
                                    >
                                        {isAllSelected
                                            ? t('deselectAll')
                                            : t('selectAll')}
                                    </EuiButton>
                                    <EuiButton
                                        size={'s'}
                                        fill
                                        onClick={() => {
                                            setOverrideModalIsOpen(true);
                                        }}
                                        iconType={() => (
                                            <WfoPencilCompact
                                                width={16}
                                                color={'currentColor'}
                                            />
                                        )}
                                        isDisabled={
                                            enableImpactButtons ||
                                            selectedIds.size === 0
                                        }
                                        isLoading={isLoading}
                                    >
                                        {t('overrideImpacts')}
                                    </EuiButton>
                                </EuiFlexGroup>
                            </EuiFlexItem>
                            <EuiFlexItem grow={1}>
                                <EuiButton
                                    size={'s'}
                                    onClick={handleAcceptImpact}
                                    fill
                                    iconType={'check'}
                                    isDisabled={enableImpactButtons}
                                    isLoading={isLoading}
                                >
                                    {t('acceptImpact')}
                                </EuiButton>
                            </EuiFlexItem>
                        </EuiFlexGroup>
                        <EuiSpacer size={'m'} />
                        <SurfImpactTable
                            serviceTicketDetail={serviceTicketDetail}
                            informCustomersWithIndex={informCustomersWithIndex}
                            setSelectedIds={setSelectedIds}
                            selectedIds={selectedIds}
                            enableImpactOverride={!enableImpactButtons}
                        />
                        {overrideModalIsOpen && (
                            <SurfImpactOverrideModal
                                serviceTicketDetail={serviceTicketDetail}
                                selectedIds={selectedIds}
                                setSelectedIds={setSelectedIds}
                                closeAction={() =>
                                    setOverrideModalIsOpen(false)
                                }
                            />
                        )}
                    </>
                )}
            </>
        )
    );
};
