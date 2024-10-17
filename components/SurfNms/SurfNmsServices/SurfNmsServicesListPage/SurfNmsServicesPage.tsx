import React, { useEffect, useState } from 'react';

import {
    DEFAULT_PAGE_SIZE,
    SortOrder,
    StoredTableConfig,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPageLayout } from '@/components/SurfNms/SurfNmsPageLayout';
import { SurfNmsServicesList } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesListPage/SurfNmsServicesList';
import { NMS_SERVICES_TABLE_LOCAL_STORAGE_KEY } from '@/constants-surf';
import { NmsServiceListItem } from '@/types';

export const SurfNmsServicesPage = () => {
    const localStorageKey = NMS_SERVICES_TABLE_LOCAL_STORAGE_KEY;
    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<NmsServiceListItem>>();

    const getStoredTableConfig =
        useStoredTableConfig<NmsServiceListItem>(localStorageKey);

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<NmsServiceListItem>({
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
            <SurfNmsServicesList
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                localStorageKey={localStorageKey}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </SurfNmsPageLayout>
    );
};
