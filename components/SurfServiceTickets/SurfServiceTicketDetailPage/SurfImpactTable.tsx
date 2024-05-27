import React, { ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiButtonIcon, EuiText, EuiToolTip } from '@elastic/eui';
import {
    WfoBadge,
    WfoBasicTable,
    WfoPencil,
    WfoTableColumns,
    getWfoBasicTableStyles,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import {
    ImpactTableColumns,
    ImpactedObject,
    InformedCustomersWithIndex,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';

import { SurfImpactOverrideModal } from './SurfImpactOverrideModal';
import { SurfImpactTableExpandedRow } from './SurfImpactTableExpandedRow';
import { getImsCalculatedImpact } from './utils';

const SUBSCRIPTION_IMPACT_FIELD_ID: keyof ImpactTableColumns = 'subscriptionId';
const SUBSCRIPTION_IMPACT_FIELD_SUBSCRIPTIONS: keyof ImpactTableColumns =
    'subscriptionDescription';
const SUBSCRIPTION_IMPACT_FIELD_AFFECTED_CUSTOMERS: keyof ImpactTableColumns =
    'affectedCustomers';
const SUBSCRIPTION_IMPACT_FIELD_INFORM_CUSTOMERS: keyof ImpactTableColumns =
    'informedCustomers';
const SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT: keyof ImpactTableColumns =
    'imsCalculatedImpact';
const SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE: keyof ImpactTableColumns =
    'impactOverride';
const SUBSCRIPTION_IMPACT_FIELD_SET_IMPACT_OVERRIDE: keyof ImpactTableColumns =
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

    const showImpactOverride =
        serviceTicketDetail.process_state ===
            ServiceTicketProcessState.OPEN_ACCEPTED ||
        serviceTicketDetail.process_state ===
            ServiceTicketProcessState.OPEN_RELATED;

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
                                ? 'Collapse'
                                : 'Expand'
                        }
                        iconType={
                            itemIdToExpandedRowMapValues[value]
                                ? 'arrowDown'
                                : 'arrowRight'
                        }
                    />
                ) : (
                    <EuiButtonIcon disabled iconType="arrowRight" />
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
                <SurfImpactLevelBadge impactedObjectImpact={value} />
            ),
            sortable: true,
        },
        impactOverride: {
            field: SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE,
            name: t('nocManualOverride'),
            width: '75',
            render: (value) => {
                return value ? (
                    <SurfImpactLevelBadge impactedObjectImpact={value} />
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

    const mapImpactedObjectsToImpactTableColumns = (
        input: ImpactedObject[],
    ): ImpactTableColumns[] => {
        return input
            .filter((object) => object.subscription_id !== null)
            .map((object, index) => {
                const informedCustomers = informCustomersWithIndex[index];
                return {
                    subscriptionId: object.subscription_id,
                    subscriptionDescription: object.subscription_description,
                    affectedCustomers: object.related_customers.length + 1,
                    informedCustomers:
                        informedCustomers.informedCustomers.length,
                    imsCalculatedImpact: getImsCalculatedImpact(object),
                    impactOverride: object.impact_override,
                    showImpactOverride: showImpactOverride,
                    impactedObjectIndex: index,
                };
            });
    };

    const handleModalAction = () => {
        setCurrentModalItemIndex(-1);
    };

    return (
        <>
            <WfoBasicTable
                data={mapImpactedObjectsToImpactTableColumns(
                    serviceTicketDetail.impacted_objects,
                )}
                columns={impactTableColumns}
                isExpandable={true}
                itemIdToExpandedRowMap={itemIdToExpandedRowMap}
                itemId="subscriptionId"
                customTableStyle={expandableTableStyle}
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
