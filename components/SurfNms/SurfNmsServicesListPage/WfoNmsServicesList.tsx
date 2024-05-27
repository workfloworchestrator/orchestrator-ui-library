import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Pagination } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    GraphqlQueryVariables,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoTableColumns,
    WfoTableWithFilter,
    getDataSortHandler,
    getPageChangeHandler,
    getQueryStringHandler,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsServiceStatusBadge';
import {
    graphQlNmsServicesFilterMapper,
    graphQlNmsServicesSortMapper,
    mapGraphQlSubscriptionsResultToServicesListItems,
} from '@/components/SurfNms/nmsObjectMappers';
import { useGetServicesQuery } from '@/rtk/endpoints/nmsServices';
import { NmsServiceListItem, NmsServiceStatus } from '@/types';

export type WfoNmsChassisListProps = {
    alwaysOnFilters?: FilterQuery<NmsServiceListItem>[];
    defaultHiddenColumns: TableColumnKeys<NmsServiceListItem> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<NmsServiceListItem>;
    setDataDisplayParam: <
        DisplayParamKey extends keyof DataDisplayParams<NmsServiceListItem>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<NmsServiceListItem>[DisplayParamKey],
    ) => void;
    overrideDefaultTableColumns?: (
        defaultTableColumns: WfoTableColumns<NmsServiceListItem>,
    ) => WfoTableColumns<NmsServiceListItem>;
};

export const WfoNmsServicesList = ({
    alwaysOnFilters,
    dataDisplayParams,
    setDataDisplayParam,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.services');

    const defaultTableColumns: WfoTableColumns<NmsServiceListItem> = {
        description: {
            field: 'description',
            name: t('description'),
            width: '20%',
            render: (cellValue, row) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${row.subscriptionId}`}>
                    {cellValue}
                </Link>
            ),
        },
        status: {
            field: 'status',
            width: '20%',
            name: t('status'),
            render: (cellValue) => (
                <SurfNmsServiceStatusBadge
                    serviceStatus={(cellValue as NmsServiceStatus) ?? ''}
                />
            ),
        },
        productType: {
            field: 'productType', // productType
            name: t('productType'),
            render: (cellValue) => cellValue,
        },
    };
    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;

    const processListQueryVars: GraphqlQueryVariables<NmsServiceListItem> = {
        first: pageSize,
        after: pageIndex * pageSize,
        sortBy: graphQlNmsServicesSortMapper(sortBy),
        filterBy: graphQlNmsServicesFilterMapper(alwaysOnFilters),
        query: queryString || undefined,
    };

    const { data, isFetching } = useGetServicesQuery(processListQueryVars);
    const { subscriptions, pageInfo } = data || {};

    const pagination: Pagination = {
        pageSize: pageSize,
        pageIndex: pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
    };

    const dataSorting: WfoDataSorting<NmsServiceListItem> = {
        field: sortBy?.field ?? 'description',
        sortOrder: sortBy?.order ?? SortOrder.ASC,
    };

    return (
        <WfoTableWithFilter<NmsServiceListItem>
            data={
                !isFetching
                    ? mapGraphQlSubscriptionsResultToServicesListItems(
                          subscriptions || [],
                      )
                    : []
            }
            tableColumns={defaultTableColumns}
            pagination={pagination}
            dataSorting={dataSorting}
            isLoading={isFetching}
            localStorageKey={localStorageKey}
            onUpdateDataSort={getDataSortHandler(setDataDisplayParam)}
            onUpdatePage={getPageChangeHandler(setDataDisplayParam)}
            onUpdateQueryString={getQueryStringHandler(setDataDisplayParam)}
            defaultHiddenColumns={[]}
            queryString={queryString}
        />
    );
};
