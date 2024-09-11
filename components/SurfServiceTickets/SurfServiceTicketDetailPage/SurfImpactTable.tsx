import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiButtonIcon, EuiText, EuiToolTip } from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    WfoBadge,
    WfoDataSorting,
    WfoPencil,
    WfoTableColumnConfig,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoNestedTable } from '@/components';
import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import {
    ImpactTableColumns,
    ImpactedObject,
    InformedCustomersWithIndex,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';
import { sortImpactTableColumns } from '@/utils/listPageUtils';

import { SurfImpactOverrideModal } from './SurfImpactOverrideModal';
import { SurfImpactTableExpandedRow } from './SurfImpactTableExpandedRow';
import { getImpactLevelPriority, getImsCalculatedImpact } from './utils';

export const SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS: keyof ImpactTableColumns =
    'subscriptionDescription';
export const SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT: keyof ImpactTableColumns =
    'imsCalculatedImpact';
export const SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE: keyof ImpactTableColumns =
    'impactOverride';

interface WfoImpactTableProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    informCustomersWithIndex: InformedCustomersWithIndex[];
}

export const SurfImpactTable = ({
    serviceTicketDetail,
    informCustomersWithIndex,
}: WfoImpactTableProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactTable',
    );
    const { theme } = useOrchestratorTheme();

    const [currentModalItemIndex, setCurrentModalItemIndex] = useState(-1);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<ImpactTableColumns>
    >({
        field: SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS,
        sortOrder: SortOrder.ASC,
    });

    const showImpactOverride =
        serviceTicketDetail.process_state ===
            ServiceTicketProcessState.OPEN_ACCEPTED ||
        serviceTicketDetail.process_state ===
            ServiceTicketProcessState.OPEN_RELATED;

    const impactTableColumns: WfoTableColumnConfig<ImpactTableColumns> = {
        subscriptionDescription: {
            columnType: ColumnType.DATA,
            label: t('subscriptionTitle'),
            width: '200',
            renderData: (value, row) => (
                <Link href={`/subscriptions/${row.subscriptionId}`}>
                    {value}
                </Link>
            ),
            isSortable: true,
        },
        affectedCustomers: {
            columnType: ColumnType.DATA,
            label: t('affectedCustomers'),
            width: '75',
            renderData: (value) => (
                <WfoBadge
                    textColor={theme.colors.text}
                    color={theme.colors.lightShade}
                >
                    {value}
                </WfoBadge>
            ),
            isSortable: true,
        },
        informedCustomers: {
            columnType: ColumnType.DATA,
            label: t('informCustomers'),
            width: '75',
            renderData: (value) => (
                <WfoBadge
                    textColor={theme.colors.text}
                    color={theme.colors.lightShade}
                >
                    {value}
                </WfoBadge>
            ),
            isSortable: true,
        },
        imsCalculatedImpact: {
            columnType: ColumnType.DATA,
            label: t('imsCalculatedImpact'),
            width: '75',
            renderData: (value) => (
                <SurfImpactLevelBadge impactedObjectImpact={value.label} />
            ),
            isSortable: true,
        },
        impactOverride: {
            columnType: ColumnType.DATA,
            label: t('nocManualOverride'),
            width: '75',
            renderData: (value) => {
                return value.label ? (
                    <SurfImpactLevelBadge impactedObjectImpact={value.label} />
                ) : (
                    <EuiText color={theme.colors.darkShade}>-</EuiText>
                );
            },
            isSortable: true,
        },
        showImpactOverrideButton: {
            columnType: ColumnType.CONTROL,
            width: '15',
            renderControl: (row) => {
                const index = serviceTicketDetail.impacted_objects.findIndex(
                    (o) => o.subscription_id === row.subscriptionId,
                );
                return (
                    row.showImpactOverride && (
                        <EuiToolTip content={t('changeImsImpactToolTip')}>
                            <EuiButtonIcon
                                onClick={() => {
                                    setCurrentModalItemIndex(index);
                                }}
                                display="base"
                                iconType={() => (
                                    <WfoPencil color="currentColor" />
                                )}
                                aria-label="Override Impact"
                            />
                        </EuiToolTip>
                    )
                );
            },
        },
    };

    // Todo move to utils or mappers.ts
    const mapImpactedObjectsToImpactTableColumns = (
        input: ImpactedObject[],
    ): ImpactTableColumns[] => {
        return input
            .filter((object) => object.subscription_id !== null)
            .map((object, index) => {
                const informedCustomers = informCustomersWithIndex[index];
                const imsCalculatedImpact = getImsCalculatedImpact(object);
                return {
                    subscriptionId: object.subscription_id,
                    subscriptionDescription: object.subscription_description,
                    affectedCustomers: object.related_customers.length + 1,
                    informedCustomers:
                        informedCustomers.informedCustomers.length,
                    imsCalculatedImpact: {
                        label: imsCalculatedImpact,
                        sortableValue:
                            getImpactLevelPriority(imsCalculatedImpact),
                    },
                    impactOverride: {
                        label: object.impact_override,
                        sortableValue: getImpactLevelPriority(
                            object.impact_override,
                        ),
                    },
                    showImpactOverride: showImpactOverride,
                    impactedObjectIndex: index,
                };
            });
    };

    const handleModalAction = () => {
        setCurrentModalItemIndex(-1);
    };

    const mappedData = mapImpactedObjectsToImpactTableColumns(
        serviceTicketDetail.impacted_objects,
    );

    const sortedData = sortImpactTableColumns(mappedData, dataSorting);

    return (
        <>
            <WfoNestedTable
                data={sortedData}
                columnConfig={impactTableColumns}
                dataSorting={[dataSorting]}
                uniqueRowId="subscriptionId"
                onUpdateDataSorting={(updatedDataSorting) => {
                    setDataSorting(updatedDataSorting);
                }}
            >
                {(row) => {
                    return (
                        <SurfImpactTableExpandedRow
                            key={row.subscriptionId}
                            impactedObjectIndex={row.impactedObjectIndex!}
                            serviceTicketId={serviceTicketDetail._id}
                        />
                    );
                }}
            </WfoNestedTable>
            {currentModalItemIndex >= 0 && (
                <SurfImpactOverrideModal
                    serviceTicketDetail={serviceTicketDetail}
                    impactedObjectIndex={currentModalItemIndex}
                    closeAction={handleModalAction}
                />
            )}
        </>
    );
};
