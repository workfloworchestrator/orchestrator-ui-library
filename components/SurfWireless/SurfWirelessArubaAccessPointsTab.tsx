import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiHealth, EuiSpacer } from '@elastic/eui';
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
import { WirelessArubaAccessPoint } from '@/types';

import { formatUptime } from './formatUptime';

export type SurfWirelessArubaAccessPointsTabProps = {
    accessPoints: WirelessArubaAccessPoint[] | null;
    serialQuery: string;
    notConsultedReason: string;
};

export const SurfWirelessArubaAccessPointsTab: FC<
    SurfWirelessArubaAccessPointsTabProps
> = ({ accessPoints, notConsultedReason, serialQuery }) => {
    const t = useTranslations('wireless.detail.aruba');

    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<WirelessArubaAccessPoint>
    >({
        field: 'name',
        sortOrder: SortOrder.ASC,
    });

    const columnConfig: WfoTableColumnConfig<WirelessArubaAccessPoint> = {
        name: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('name'),
            width: '200px',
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
            width: '120px',
        },
        status: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('status'),
            width: '110px',
            renderData: (value, row) => (
                <EuiHealth color={row.isOnline ? 'success' : 'danger'}>
                    {value}
                </EuiHealth>
            ),
        },
        siteName: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('site'),
        },
        uptimeMillis: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('uptime'),
            width: '110px',
            renderData: (value) => formatUptime(value),
        },
        lastSeenAt: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('lastSeen'),
            width: '180px',
        },
    };

    if (accessPoints === null) {
        return (
            <>
                <EuiSpacer />
                <SurfWirelessNotConsulted title={notConsultedReason} />
            </>
        );
    }

    return (
        <>
            <EuiSpacer />
            <WfoTable<WirelessArubaAccessPoint>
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
