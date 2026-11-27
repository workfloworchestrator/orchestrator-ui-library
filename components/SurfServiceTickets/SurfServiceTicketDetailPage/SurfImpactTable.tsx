import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiCheckbox, EuiText } from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    WfoBadge,
    WfoDataSorting,
    WfoTableColumnConfig,
    toOptionalObjectProperty,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoNestedTable } from '@/components';
import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import {
    ImpactTableColumns,
    InformedCustomersWithIndex,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';
import { sortImpactTableColumns } from '@/utils/listPageUtils';

import { SurfImpactTableExpandedRow } from './SurfImpactTableExpandedRow';
import { mapImpactedObjectsToImpactTableColumns } from './utils';

export const SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS: keyof ImpactTableColumns =
    'subscriptionDescription';
export const SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT: keyof ImpactTableColumns =
    'imsCalculatedImpact';
export const SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE: keyof ImpactTableColumns =
    'impactOverride';

interface WfoImpactTableProps {
    serviceTicketDetail: ServiceTicketWithDetails;
    informCustomersWithIndex: InformedCustomersWithIndex[];
    selectedIds: Set<string>;
    setSelectedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
    enableImpactOverride: boolean;
}

export const SurfImpactTable = ({
    serviceTicketDetail,
    informCustomersWithIndex,
    selectedIds,
    setSelectedIds,
    enableImpactOverride,
}: WfoImpactTableProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactTable',
    );
    const { theme } = useOrchestratorTheme();

    const toggleSelected = (id: string) => {
        setSelectedIds((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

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
        ...toOptionalObjectProperty(
            {
                selectForImpactOverride: {
                    columnType: ColumnType.CONTROL,
                    label: t('selectForImpactOverride'),
                    width: '15',
                    renderControl: (row: ImpactTableColumns) => {
                        const isChecked = selectedIds.has(row.subscriptionId);
                        return (
                            <EuiCheckbox
                                checked={isChecked}
                                id={`impact-override-${row.subscriptionId}`}
                                aria-label={`${t('selectForImpactOverride')}: ${row.subscriptionDescription}`}
                                onChange={() =>
                                    toggleSelected(row.subscriptionId)
                                }
                            />
                        );
                    },
                },
            },
            enableImpactOverride,
        ),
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
            label: t('expectedServiceImpact'),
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
                    <EuiText size="m" color={theme.colors.darkShade}>
                        -
                    </EuiText>
                );
            },
            isSortable: true,
        },
    };

    const mappedData = mapImpactedObjectsToImpactTableColumns(
        serviceTicketDetail.impacted_objects,
        informCustomersWithIndex,
        showImpactOverride,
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
        </>
    );
};
