import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLink, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    SortOrder,
    WfoDataSorting,
    WfoTable,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessNotConsulted } from '@/components/SurfWireless/SurfWirelessNotConsulted';
import { filterBySerial } from '@/components/SurfWireless/filterBySerial';
import { sortRows } from '@/components/SurfWireless/sortRows';
import { useGetSurfConfig } from '@/contexts';
import { WirelessJiraAccessPoint } from '@/types';
import { getJiraAssetUrl } from '@/utils';

export type SurfWirelessJiraAccessPointsTabProps = {
    accessPoints: WirelessJiraAccessPoint[] | null;
    serialQuery: string;
};

export const SurfWirelessJiraAccessPointsTab: FC<
    SurfWirelessJiraAccessPointsTabProps
> = ({ accessPoints, serialQuery }) => {
    const t = useTranslations('wireless.detail.jira');
    const { jiraAppBaseUrl } = useGetSurfConfig();

    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<WirelessJiraAccessPoint>
    >({
        field: 'name',
        sortOrder: SortOrder.ASC,
    });

    const columnConfig: WfoTableColumnConfig<WirelessJiraAccessPoint> = {
        name: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('name'),
            width: '200px',
        },
        key: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('key'),
            width: '160px',
            renderData: (value) => (
                <EuiLink
                    href={getJiraAssetUrl(jiraAppBaseUrl, value)}
                    target="_blank"
                >
                    {value}
                </EuiLink>
            ),
        },
        serial: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('serial'),
            width: '160px',
        },
        model: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('model'),
        },
        brand: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('brand'),
            width: '100px',
        },
        ciStatus: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('ciStatus'),
            width: '100px',
        },
        firmwareVersion: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('firmwareVersion'),
            width: '120px',
        },
        supplier: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('supplier'),
        },
    };

    if (accessPoints === null) {
        return (
            <>
                <EuiSpacer />
                <SurfWirelessNotConsulted title={t('notConsulted')} />
            </>
        );
    }

    return (
        <>
            <EuiSpacer />
            <WfoTable<WirelessJiraAccessPoint>
                data={sortRows(
                    filterBySerial(accessPoints, serialQuery),
                    dataSorting,
                )}
                columnConfig={columnConfig}
                dataSorting={[dataSorting]}
                onUpdateDataSorting={setDataSorting}
            />
        </>
    );
};
