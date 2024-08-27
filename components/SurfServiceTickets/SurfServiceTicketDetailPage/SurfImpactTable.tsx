import React, { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Criteria, EuiButtonIcon, EuiText, EuiToolTip } from '@elastic/eui';
import {
    SortOrder,
    WfoBadge,
    WfoBasicTable,
    WfoDataSorting,
    WfoPencil,
    WfoTableColumns,
    getWfoBasicTableStyles,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ColumnType, WfoNestedTable, WfoTableColumnConfig } from '@/components';
import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import {
    ImpactTableColumns,
    ImpactedObject,
    InformedCustomersWithIndex,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';
import {
    getSortDirectionFromEuiTableSort,
    sortImpactTableColumns,
} from '@/utils/listPageUtils';

import { SurfImpactOverrideModal } from './SurfImpactOverrideModal';
import { SurfImpactTableExpandedRow } from './SurfImpactTableExpandedRow';
import { getImpactLevelPriority, getImsCalculatedImpact } from './utils';

export const SUBSCRIPTION_IMPACT_FIELD_ID: keyof ImpactTableColumns =
    'subscriptionId';
export const SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS: keyof ImpactTableColumns =
    'subscriptionDescription';
export const SUBSCRIPTION_IMPACT_FIELD_AFFECTED_CUSTOMERS: keyof ImpactTableColumns =
    'affectedCustomers';
export const SUBSCRIPTION_IMPACT_FIELD_INFORM_CUSTOMERS: keyof ImpactTableColumns =
    'informedCustomers';
export const SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT: keyof ImpactTableColumns =
    'imsCalculatedImpact';
export const SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE: keyof ImpactTableColumns =
    'impactOverride';
export const SUBSCRIPTION_IMPACT_FIELD_SET_IMPACT_OVERRIDE: keyof ImpactTableColumns =
    'showImpactOverride';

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
    const { expandableTableStyle } = useWithOrchestratorTheme(
        getWfoBasicTableStyles,
    );

    const [itemIdToExpandedRowMap, setItemIdToExpandedRowMap] = useState<
        Record<string, ReactNode>
    >({});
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

    // This is the toggle to expand/collapse
    const toggleDetails = (impactTableColumns: ImpactTableColumns) => {
        const itemIdToExpandedRowMapValues = { ...itemIdToExpandedRowMap };
        const subscriptionId = impactTableColumns.subscriptionId!;

        if (itemIdToExpandedRowMapValues[subscriptionId]) {
            delete itemIdToExpandedRowMapValues[subscriptionId];
        } else if (subscriptionId) {
            itemIdToExpandedRowMapValues[subscriptionId] = (
                <SurfImpactTableExpandedRow
                    impactedObjectIndex={
                        impactTableColumns.impactedObjectIndex!
                    }
                    serviceTicketId={serviceTicketDetail._id}
                />
            );
        }
        setItemIdToExpandedRowMap(itemIdToExpandedRowMapValues);
    };

    const impactTableColumns: WfoTableColumns<ImpactTableColumns> = {
        subscriptionId: {
            field: SUBSCRIPTION_IMPACT_FIELD_ID,
            width: '20',
            name: '',
            render: (value, object) => {
                const itemIdToExpandedRowMapValues = {
                    ...itemIdToExpandedRowMap,
                };
                return value ? (
                    <EuiButtonIcon
                        onClick={() => toggleDetails(object)}
                        aria-label={
                            itemIdToExpandedRowMapValues[value]
                                ? t('collapse')
                                : t('expand')
                        }
                        iconType={
                            itemIdToExpandedRowMapValues[value]
                                ? 'arrowDown'
                                : 'arrowRight'
                        }
                    />
                ) : (
                    <EuiButtonIcon
                        disabled
                        iconType="arrowRight"
                        aria-label={t('expanded')}
                    />
                );
            },
        },
        subscriptionDescription: {
            field: SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS,
            name: t('subscriptionTitle'),
            width: '200',
            render: (value, object) => (
                <Link href={`/subscriptions/${object.subscriptionId}`}>
                    {value}
                </Link>
            ),
            sortable: true,
        },
        affectedCustomers: {
            field: SUBSCRIPTION_IMPACT_FIELD_AFFECTED_CUSTOMERS,
            name: t('affectedCustomers'),
            width: '75',
            render: (value) => (
                <WfoBadge
                    textColor={theme.colors.text}
                    color={theme.colors.lightShade}
                >
                    {value}
                </WfoBadge>
            ),
            sortable: true,
        },
        informedCustomers: {
            field: SUBSCRIPTION_IMPACT_FIELD_INFORM_CUSTOMERS,
            name: t('informCustomers'),
            width: '75',
            render: (value) => (
                <WfoBadge
                    textColor={theme.colors.text}
                    color={theme.colors.lightShade}
                >
                    {value}
                </WfoBadge>
            ),
            sortable: true,
        },
        imsCalculatedImpact: {
            field: SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT,
            name: t('imsCalculatedImpact'),
            width: '75',
            render: (value) => (
                <SurfImpactLevelBadge impactedObjectImpact={value.label} />
            ),
            sortable: true,
        },
        impactOverride: {
            field: SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE,
            name: t('nocManualOverride'),
            width: '75',
            render: (value) => {
                return value.label ? (
                    <SurfImpactLevelBadge impactedObjectImpact={value.label} />
                ) : (
                    <EuiText color={theme.colors.darkShade}>-</EuiText>
                );
            },
            sortable: true,
        },
        showImpactOverride: {
            field: SUBSCRIPTION_IMPACT_FIELD_SET_IMPACT_OVERRIDE,
            name: '',
            width: '15',
            render: (value, object) => {
                const index = serviceTicketDetail.impacted_objects.findIndex(
                    (o) => o.subscription_id === object.subscriptionId,
                );
                return (
                    value && (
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

    const impactTableColumns2: WfoTableColumnConfig<ImpactTableColumns> = {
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

    const onCriteriaChange = ({ sort }: Criteria<ImpactTableColumns>) => {
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromEuiTableSort(sortDirection);
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
    };

    const mappedData = mapImpactedObjectsToImpactTableColumns(
        serviceTicketDetail.impacted_objects,
    );

    const sortedData = sortImpactTableColumns(mappedData, dataSorting);

    return (
        <>
            <WfoNestedTable
                data={mappedData}
                columnConfig={impactTableColumns2}
                uniqueRowId="subscriptionId"
            >
                {(row) => {
                    return (
                        <SurfImpactTableExpandedRow
                            impactedObjectIndex={row.impactedObjectIndex!}
                            serviceTicketId={serviceTicketDetail._id}
                        />
                    );
                }}
            </WfoNestedTable>
            <WfoBasicTable
                data={sortedData}
                columns={impactTableColumns}
                isExpandable={true}
                itemIdToExpandedRowMap={itemIdToExpandedRowMap}
                itemId="subscriptionId"
                customTableStyle={expandableTableStyle}
                onCriteriaChange={onCriteriaChange}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
                dataSorting={dataSorting}
            />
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
