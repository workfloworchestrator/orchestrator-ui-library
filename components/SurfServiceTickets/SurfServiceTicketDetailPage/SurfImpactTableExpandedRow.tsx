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
    ColumnType,
    WfoBadge,
    WfoCheckmarkCircleFill,
    WfoTableColumnConfig,
    WfoViewList,
    WfoXCircleFill,
    getWfoTableStyles,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components/SurfBadges/SurfImpactLevelBadge';
import { getImpactTableExpandedRowData } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { WfoTdFullWidth } from '@/components/WfoNestedTable';
import { WfoInnerTable } from '@/components/WfoNestedTable/WfoInnerTable';
import { getWfoNestedTableStyles } from '@/components/WfoNestedTable/styles';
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
    const { rowStyle, expandedRowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const { firstColumnLeftMarginStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );

    const [isContactsModalOpen, setIsContactsModalOpen] =
        useState<CustomerWithContacts>();
    const [isImsModalOpen, setIsImsModalOpen] = useState<boolean | undefined>();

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
                <WfoInnerTable
                    data={impactCustomerTableData.expandedRowData}
                    columnConfig={columns}
                />
                <tr css={[rowStyle, expandedRowStyle]}>
                    <WfoTdFullWidth
                        css={[cellStyle, firstColumnLeftMarginStyle]}
                    >
                        <ShowImsInformationButton />
                    </WfoTdFullWidth>
                </tr>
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
                                <EuiPanel
                                    hasBorder={false}
                                    css={{ marginInline: '10vw' }}
                                >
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
