import React, { useEffect, useState } from 'react';

import {
    DEFAULT_PAGE_SIZE,
    SortOrder,
    StoredTableConfig,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsChassisInMaintenanceModeList } from '@/components/SurfNms/SurfNmsChassisListPage/SurfNmsChassisInMaintenanceModeList';
import { SurfNmsChassisList } from '@/components/SurfNms/SurfNmsChassisListPage/SurfNmsChassisList';
import { SurfNmsPageLayout } from '@/components/SurfNms/SurfNmsPageLayout';
import { NMS_CHASSIS_TABLE_LOCAL_STORAGE_KEY } from '@/constants-surf';
import { NmsChassisListItem } from '@/types';

export const SurfNmsChassisListPage = () => {
    const localStorageKey = NMS_CHASSIS_TABLE_LOCAL_STORAGE_KEY;
    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<NmsChassisListItem>>();

    const getStoredTableConfig =
        useStoredTableConfig<NmsChassisListItem>(localStorageKey);

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<NmsChassisListItem>({
            // TODO: Improvement: A default pageSize value is set to avoid a graphql error when the query is executed
            // https://github.com/workfloworchestrator/orchestrator-ui/issues/261
            pageSize: tableDefaults?.selectedPageSize || DEFAULT_PAGE_SIZE,
            sortBy: {
                field: 'description',
                order: SortOrder.ASC,
            },
        });

    return (
        <SurfNmsPageLayout>
            <SurfNmsChassisInMaintenanceModeList />
            <SurfNmsChassisList
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                localStorageKey={localStorageKey}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </SurfNmsPageLayout>
    );
};
