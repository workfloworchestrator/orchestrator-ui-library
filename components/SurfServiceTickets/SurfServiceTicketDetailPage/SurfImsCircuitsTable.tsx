import React, { useContext } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink, EuiText } from '@elastic/eui';
import {
    ColumnType,
    WfoTable,
    WfoTableColumnConfig,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfigContext } from '@/contexts/SurfConfigContext';
import { IMSCircuit } from '@/types';

interface WfoImpactedCustomersTableProps {
    imsCircuits: IMSCircuit[];
}

export const SurfImsCircuitsTable = ({
    imsCircuits,
}: WfoImpactedCustomersTableProps) => {
    const t = useTranslations(
        'cim.serviceTickets.detail.tabDetails.general.subscriptionImpactCustomerTable',
    );
    const { theme } = useOrchestratorTheme();
    const { imsBaseUrl } = useContext(SurfConfigContext);
    const imsLink = imsBaseUrl.concat('/form', '/circuit', '/');

    const imsCircuitsTableColumns: WfoTableColumnConfig<IMSCircuit> = {
        ims_circuit_id: {
            columnType: ColumnType.DATA,
            label: t('imsCircuitId'),
            width: '20px',
            renderData: (value) => (
                <EuiText color={theme.colors.primary} size={'xs'}>
                    <EuiLink href={imsLink + value} target="_blank">
                        <b>{value}</b>
                    </EuiLink>
                </EuiText>
            ),
        },
        ims_circuit_name: {
            columnType: ColumnType.DATA,
            label: t('imsCircuitName'),
            width: '70px',
            // truncateText: false, // todo implement in WfoTable
            renderData: (value) => <EuiText size={'xs'}>{value}</EuiText>,
        },
        extra_information: {
            columnType: ColumnType.DATA,
            label: t('extraInformation'),
            width: '70px',
            // truncateText: false, // todo implement in WfoTable
            renderData: (value) => (
                <EuiText className="eui-textBreakWord" size={'xs'}>
                    {value}
                </EuiText>
            ),
        },
        impact: {
            columnType: ColumnType.DATA,
            label: t('impact'),
            width: '16px',
            renderData: (value) => <EuiText size={'xs'}>{value}</EuiText>,
        },
    };

    return (
        <WfoTable data={imsCircuits} columnConfig={imsCircuitsTableColumns} />
    );
};
