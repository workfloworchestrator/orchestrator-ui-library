import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiButtonEmpty,
    EuiButtonIcon,
    EuiFlexGroup,
    EuiFlexItem,
    EuiFocusTrap,
    EuiOverlayMask,
    EuiPanel,
    EuiPortal,
    EuiText,
    EuiToolTip,
} from '@elastic/eui';
import {
    WfoBadge,
    WfoBasicTable,
    WfoCheckmarkCircleFill,
    WfoTableColumns,
    WfoViewList,
    WfoXCircleFill,
    getWfoBasicTableStyles,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import { getImpactTableExpandedRowData } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { SERVICE_TICKET_POLLING_INTERVAL } from '@/constants-surf';
import { useGetAppSettingsQuery } from '@/rtk/endpoints/appSettings';
import { useGetTicketDetailQuery } from '@/rtk/endpoints/ticketDetail';
import {
    CustomerWithContacts,
    ImpactNotificationLevel,
    ImpactTableExpandedRowColumns,
} from '@/types';

import { SurfCustomersContactsModal } from './SurfCustomersContactsModal';
import { SurfImsCircuitsTable } from './SurfImsCircuitsTable';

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
    const [isImsModalOpen, setIsImsModalOpen] = useState<boolean | undefined>();
    const { dropDownTableStyle } = useWithOrchestratorTheme(
        getWfoBasicTableStyles,
    );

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
    const imsCircuts = impactedObject.ims_circuits;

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

    const columns: WfoTableColumns<ImpactTableExpandedRowColumns> = {
        customer: {
            name: t('customers'),
            field: 'customer',
            render: (customer) => (
                <EuiText size="s">
                    <b>{customer.customer_abbrev}</b>
                </EuiText>
            ),
        },
        relation: {
            field: 'relation',
            name: t('relation'),
            render: (value) => (
                <WfoBadge textColor={theme.colors.darkestShade}>
                    {value}
                </WfoBadge>
            ),
        },
        contacts: {
            field: 'contacts',
            name: t('contacts'),
            render: (value, object) => (
                <EuiButtonEmpty
                    size={'xs'}
                    onClick={() =>
                        setIsContactsModalOpen({
                            name: object.customer.customer_name,
                            contacts: value,
                        })
                    }
                >
                    <EuiText>
                        <u>{value.length}</u>
                    </EuiText>
                </EuiButtonEmpty>
            ),
        },
        effectiveImpact: {
            field: 'effectiveImpact',
            name: t('effectiveImpact'),
            render: (value) => (
                <EuiToolTip
                    content={effectiveImpactDescription}
                    title={t('effectiveImpact')}
                >
                    <SurfImpactLevelBadge impactedObjectImpact={value} />
                </EuiToolTip>
            ),
        },
        effectiveNotification: {
            field: 'effectiveNotification',
            name: t('effectiveNotification'),
            render: (value, object) => (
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
            field: 'isCustomerInformed',
            name: t('informCustomer'),
            render: (value) =>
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

    const handleCloseImsModal = () => {
        setIsImsModalOpen(undefined);
    };

    const handleOpenImsModal = () => {
        setIsImsModalOpen(true);
    };

    const ShowImsInformationButton = () => (
        <EuiButtonEmpty size="s" onClick={handleOpenImsModal}>
            <EuiFlexGroup gutterSize="s" alignItems="center">
                <EuiFlexItem>
                    <WfoViewList color={theme.colors.primary} />
                </EuiFlexItem>
                <EuiFlexItem>
                    <EuiText size="s" color={theme.colors.primary}>
                        <b>{t('showImsServiceInformation')}</b>
                    </EuiText>
                </EuiFlexItem>
            </EuiFlexGroup>
        </EuiButtonEmpty>
    );

    return (
        cimSettings && (
            <>
                <EuiFlexGroup
                    gutterSize={'xs'}
                    direction="column"
                    alignItems={'flexStart'}
                    css={{ backgroundColor: theme.colors.lightestShade }}
                >
                    <EuiFlexItem>
                        <WfoBasicTable
                            data={impactCustomerTableData.expandedRowData}
                            columns={columns}
                            customTableStyle={dropDownTableStyle}
                        />
                    </EuiFlexItem>
                    <EuiFlexItem>
                        <ShowImsInformationButton />
                    </EuiFlexItem>
                </EuiFlexGroup>
                {isContactsModalOpen && (
                    <SurfCustomersContactsModal
                        customerWithContacts={isContactsModalOpen}
                        handleClose={handleCloseContactsModal}
                    />
                )}
                {isImsModalOpen && (
                    <EuiPortal>
                        <EuiOverlayMask>
                            <EuiFocusTrap onClickOutside={handleCloseImsModal}>
                                <EuiPanel css={{ marginInline: '10vw' }}>
                                    <EuiFlexGroup justifyContent="spaceBetween">
                                        <EuiText
                                            size="s"
                                            css={{ marginLeft: theme.size.m }}
                                        >
                                            <b>
                                                {t('imsInformationModalTitle')}
                                            </b>
                                        </EuiText>
                                        <EuiButtonIcon
                                            iconType="cross"
                                            onClick={handleCloseImsModal}
                                            onKeyDown={handleCloseImsModal}
                                            color="text"
                                            css={{
                                                float: 'right',
                                                marginBottom: theme.size.m,
                                            }}
                                            aria-label={t('close')}
                                        />
                                    </EuiFlexGroup>
                                    <SurfImsCircuitsTable
                                        imsCircuits={imsCircuts}
                                    />
                                </EuiPanel>
                            </EuiFocusTrap>
                        </EuiOverlayMask>
                    </EuiPortal>
                )}
            </>
        )
    );
};
