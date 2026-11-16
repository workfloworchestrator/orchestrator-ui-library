import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonEmpty, EuiText, EuiToolTip } from '@elastic/eui';
import {
    ColumnType,
    WfoBadge,
    WfoCheckmarkCircleFill,
    WfoTableColumnConfig,
    WfoXCircleFill,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import { getImpactTableExpandedRowData } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { WfoInnerTable } from '@/components/WfoNestedTable/WfoInnerTable';
import { SERVICE_TICKET_POLLING_INTERVAL } from '@/constants-surf';
import { useGetAppSettingsQuery } from '@/rtk/endpoints/appSettings';
import { useGetTicketDetailQuery } from '@/rtk/endpoints/ticketDetail';
import {
    CustomerWithContacts,
    ImpactNotificationLevel,
    ImpactTableExpandedRowColumns,
} from '@/types';

import { SurfCustomersContactsModal } from './SurfCustomersContactsModal';

interface WfoImpactTableExpandedRowProps {
    impactedObjectIndex: number;
    serviceTicketId: string;
}

export const SurfImpactTableExpandedRow = ({
    impactedObjectIndex,
    serviceTicketId,
}: WfoImpactTableExpandedRowProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactCustomerTable',
    );
    const { theme } = useOrchestratorTheme();

    const [isContactsModalOpen, setIsContactsModalOpen] =
        useState<CustomerWithContacts>();

    const { data: cimSettings } = useGetAppSettingsQuery();
    const defaultSendingLevel = cimSettings
        ? cimSettings.defaultSendingLevel
        : ImpactNotificationLevel.NEVER;

    const { data: serviceTicket } = useGetTicketDetailQuery(
        {
            serviceTicketId: serviceTicketId,
        },
        { pollingInterval: SERVICE_TICKET_POLLING_INTERVAL },
    );
    const impactedObject = serviceTicket!.impacted_objects[impactedObjectIndex];

    const impactCustomerTableData = getImpactTableExpandedRowData(
        impactedObject,
        defaultSendingLevel,
    );

    const effectiveNotificationDescription = t.rich(
        'effectiveNotificationDescription',
        {
            br: () => <br />,
            p: (chunks) => <p>{chunks}</p>,
        },
    );

    const effectiveImpactDescription = t.rich('effectiveImpactDescription', {
        br: () => <br />,
        p: (chunks) => <p>{chunks}</p>,
    });

    const columns: WfoTableColumnConfig<ImpactTableExpandedRowColumns> = {
        customer: {
            columnType: ColumnType.DATA,
            label: t('customers'),
            width: '200px',
            renderData: (customer) => (
                <EuiText size="s">
                    <b>{customer.customer_abbrev}</b>
                </EuiText>
            ),
        },
        relation: {
            columnType: ColumnType.DATA,
            label: t('relation'),
            width: '200px',
            renderData: (value) => (
                <WfoBadge textColor={theme.colors.darkestShade}>
                    {value}
                </WfoBadge>
            ),
        },
        contacts: {
            columnType: ColumnType.DATA,
            label: t('contacts'),
            width: '200px',
            renderData: (value, object) => (
                <EuiButtonEmpty
                    size={'xs'}
                    onClick={() =>
                        setIsContactsModalOpen({
                            name: object.customer.customer_name,
                            contacts: value,
                        })
                    }
                >
                    <EuiText size="m">
                        <u>{value.length}</u>
                    </EuiText>
                </EuiButtonEmpty>
            ),
        },
        effectiveImpact: {
            columnType: ColumnType.DATA,
            label: t('effectiveImpact'),
            width: '200px',
            renderData: (value) => (
                <EuiToolTip
                    content={effectiveImpactDescription}
                    title={t('effectiveImpact')}
                >
                    <SurfImpactLevelBadge impactedObjectImpact={value} />
                </EuiToolTip>
            ),
        },
        effectiveNotification: {
            columnType: ColumnType.DATA,
            label: t('effectiveNotification'),
            width: '200px',
            renderData: (value, object) => (
                <EuiToolTip
                    content={effectiveNotificationDescription}
                    title={t('effectiveNotification')}
                >
                    {object.minl ? (
                        <SurfImpactLevelBadge
                            impactedObjectImpact={value}
                            isOverride={true}
                        />
                    ) : (
                        <SurfImpactLevelBadge
                            impactedObjectImpact={defaultSendingLevel}
                        />
                    )}
                </EuiToolTip>
            ),
        },
        isCustomerInformed: {
            columnType: ColumnType.DATA,
            label: t('informCustomer'),
            width: '200px',
            renderData: (value) =>
                value ? (
                    <WfoCheckmarkCircleFill
                        width={24}
                        height={24}
                        color={theme.colors.success}
                    />
                ) : (
                    <WfoXCircleFill
                        width={24}
                        height={24}
                        color={theme.colors.danger}
                    />
                ),
        },
    };

    const handleCloseContactsModal = () => {
        setIsContactsModalOpen(undefined);
    };

    return (
        cimSettings && (
            <>
                <WfoInnerTable
                    data={impactCustomerTableData.expandedRowData}
                    columnConfig={columns}
                />
                {isContactsModalOpen && (
                    <SurfCustomersContactsModal
                        customerWithContacts={isContactsModalOpen}
                        handleClose={handleCloseContactsModal}
                    />
                )}
            </>
        )
    );
};
