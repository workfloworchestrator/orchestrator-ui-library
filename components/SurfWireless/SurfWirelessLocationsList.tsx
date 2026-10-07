import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    SortOrder,
    WfoDataSorting,
    WfoFirstPartUUID,
    WfoInsyncIcon,
    WfoTable,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { sortRows } from '@/components/SurfWireless/sortRows';
import { WirelessLocationSummary } from '@/types';
import { getWirelessLocationPath } from '@/utils';

export type SurfWirelessLocationsListProps = {
    customerShortcode: string;
    locations: WirelessLocationSummary[];
};

export const SurfWirelessLocationsList: FC<SurfWirelessLocationsListProps> = ({
    customerShortcode,
    locations,
}) => {
    const t = useTranslations('wireless.locations');
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<WirelessLocationSummary>
    >({ field: 'wifiLocation', sortOrder: SortOrder.ASC });

    const columnConfig: WfoTableColumnConfig<WirelessLocationSummary> = {
        wifiLocation: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('location'),
            width: '260px',
            renderData: (value, row) => (
                <Link
                    href={getWirelessLocationPath(
                        row.subscriptionId,
                        customerShortcode,
                        value?.locationName,
                    )}
                >
                    {value?.locationName || row.description}
                </Link>
            ),
        },
        description: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('description'),
        },
        subscriptionId: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('subscriptionId'),
            width: '120px',
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value,
        },
        insync: {
            columnType: ColumnType.DATA,
            isSortable: true,
            label: t('insync'),
            width: '80px',
            renderData: (value) => <WfoInsyncIcon inSync={value} />,
        },
    };

    return (
        <WfoTable<WirelessLocationSummary>
            data={sortRows(locations, dataSorting, {
                // The cell shows the location name, falling back to the description.
                wifiLocation: (row) =>
                    row.wifiLocation?.locationName || row.description,
            })}
            columnConfig={columnConfig}
            dataSorting={[dataSorting]}
            onUpdateDataSorting={setDataSorting}
        />
    );
};
