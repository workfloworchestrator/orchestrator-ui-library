import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink, EuiSpacer, EuiSwitch } from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    WfoDataSorting,
    WfoTable,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessNotConsulted } from '@/components/SurfWireless/SurfWirelessNotConsulted';
import { SurfWirelessStatusBadge } from '@/components/SurfWireless/SurfWirelessStatusBadge';
import { filterBySerial } from '@/components/SurfWireless/filterBySerial';
import { sortRows } from '@/components/SurfWireless/sortRows';
import { useGetSurfConfig } from '@/contexts';
import { WirelessAccessPointComparison, WirelessMatchStatus } from '@/types';
import { getJiraAssetUrl } from '@/utils';

import { getMatchStatusSeverity } from './matchStatusSeverity';

export type SurfWirelessComparisonTabProps = {
    comparison: WirelessAccessPointComparison[] | null;
    serialQuery: string;
    notConsultedReason: string;
};

/** Jira and Aruba side by side per serial, as on the Excel report's location sheet. */
export const SurfWirelessComparisonTab: FC<SurfWirelessComparisonTabProps> = ({
    comparison,
    serialQuery,
    notConsultedReason,
}) => {
    const t = useTranslations('wireless.detail.comparison');
    const { jiraAppBaseUrl } = useGetSurfConfig();
    // On by default: the tab exists to answer "what is missing where", and a location with
    // dozens of matching APs would otherwise bury the one that is not.
    const [onlyDifferences, setOnlyDifferences] = useState(true);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<WirelessAccessPointComparison>
    >({ field: 'matchStatus', sortOrder: SortOrder.ASC });

    const columnConfig: WfoTableColumnConfig<WirelessAccessPointComparison> = {
        matchStatus: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('matchStatus'),
            width: '150px',
            renderData: (value) => (
                <SurfWirelessStatusBadge
                    status={value}
                    severity={getMatchStatusSeverity(value)}
                />
            ),
        },
        serial: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('serial'),
            width: '160px',
        },
        jiraName: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('jiraName'),
            width: '200px',
        },
        jiraKey: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('jiraKey'),
            width: '140px',
            renderData: (value) =>
                value && (
                    <EuiLink
                        href={getJiraAssetUrl(jiraAppBaseUrl, value)}
                        target="_blank"
                    >
                        {value}
                    </EuiLink>
                ),
        },
        jiraCiStatus: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('jiraCiStatus'),
            width: '110px',
        },
        arubaName: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('arubaName'),
            width: '200px',
        },
        arubaStatus: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('arubaStatus'),
            width: '110px',
        },
        arubaSite: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('arubaSite'),
        },
    };

    if (comparison === null) {
        return (
            <>
                <EuiSpacer />
                <SurfWirelessNotConsulted title={notConsultedReason} />
            </>
        );
    }

    const rows = onlyDifferences
        ? comparison.filter(
              ({ matchStatus }) => matchStatus !== WirelessMatchStatus.OK,
          )
        : comparison;

    return (
        <>
            <EuiSpacer />
            <EuiSwitch
                label={t('onlyDifferences')}
                checked={onlyDifferences}
                onChange={(event) => setOnlyDifferences(event.target.checked)}
            />
            <EuiSpacer size="m" />
            <WfoTable<WirelessAccessPointComparison>
                data={sortRows(filterBySerial(rows, serialQuery), dataSorting)}
                columnConfig={columnConfig}
                dataSorting={[dataSorting]}
                onUpdateDataSorting={setDataSorting}
            />
        </>
    );
};
