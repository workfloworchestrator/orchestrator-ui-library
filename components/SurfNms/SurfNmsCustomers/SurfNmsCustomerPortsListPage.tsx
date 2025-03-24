import React, { useEffect, useState } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    SortOrder,
    StoredTableConfig,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE,
    SurfNmsCustomerPortsList,
} from '@/components/SurfNms/SurfNmsCustomers/SurfNmsCustomerPortsList';
import {
    DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
    NMS_CUSTOMER_DETAIL_PORTS_LOCAL_STORAGE_KEY,
} from '@/constants-surf';
import { NmsCustomer, NmsCustomerDetailPortsListItem } from '@/types';

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: NmsCustomer;
};

export const SurfNmsCustomerPortsListPage = ({
    currentCustomer,
}: WfoNmsCustomerPortsListProps) => {
    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<NmsCustomerDetailPortsListItem>>();

    const localStorageKey = NMS_CUSTOMER_DETAIL_PORTS_LOCAL_STORAGE_KEY;

    const getStoredTableConfig =
        useStoredTableConfig<NmsCustomerDetailPortsListItem>(localStorageKey);

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<NmsCustomerDetailPortsListItem>({
            // TODO: Improvement: A default pageSize value is set to avoid a graphql error when the query is executed
            // the fist time before the useEffect has populated the tableDefaults. Better is to create a way for
            // the query to wait for the values to be available
            // https://github.com/workfloworchestrator/orchestrator-ui/issues/261
            pageSize:
                tableDefaults?.selectedPageSize ||
                DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
            sortBy: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE,
                order: SortOrder.DESC,
            },
        });

    return (
        <>
            <EuiSpacer />
            <SurfNmsCustomerPortsList
                currentCustomer={currentCustomer}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
                localStorageKey={localStorageKey}
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
            />
        </>
    );
};
