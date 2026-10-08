import React, { useEffect, useState } from 'react';

import {
    DEFAULT_PAGE_SIZE,
    SortOrder,
    StoredTableConfig,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPageLayout } from '@/components/SurfNms/SurfNmsPageLayout';
import { NMS_FIBERS_TABLE_LOCAL_STORAGE_KEY } from '@/constants-surf';

import { SurfNmsFibersList } from './SurfNmsFibersList';
import { OloCircuitTableRow } from './fiberListUtils';

export const SurfNmsFibersPage = () => {
    const localStorageKey = NMS_FIBERS_TABLE_LOCAL_STORAGE_KEY;
    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<OloCircuitTableRow>>();
    const getStoredTableConfig =
        useStoredTableConfig<OloCircuitTableRow>(localStorageKey);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<OloCircuitTableRow>({
            pageSize: tableDefaults?.selectedPageSize || DEFAULT_PAGE_SIZE,
            sortBy: {
                field: 'name',
                order: SortOrder.ASC,
            },
        });

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    return (
        <SurfNmsPageLayout>
            <SurfNmsFibersList
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                localStorageKey={localStorageKey}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </SurfNmsPageLayout>
    );
};
