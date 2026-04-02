import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    GraphqlQueryVariables,
    Pagination,
    TableColumnKeys,
    WfoAdvancedTable,
    WfoAdvancedTableColumnConfig,
    WfoDataSorting,
    WfoFirstPartUUID,
    WfoSubscriptionNoteEdit,
    getDataSortHandler,
    getPageIndexChangeHandler,
    getPageSizeChangeHandler,
    getQueryStringHandler,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components/SurfBadges/SurfNmsMetricsBadges/SurfNmsServiceStatusBadge';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import {
    graphQlNmsServicesSortMapper,
    mapGraphQlSubscriptionsResultToServicesListItems,
} from '@/components/SurfNms/nmsObjectMappers';
import { PATH_NMS_CUSTOMERS, PATH_NMS_SERVICES } from '@/constants-surf';
import { useGetServicesQuery } from '@/rtk/endpoints/nmsServices';
import { NmsServiceListItem, NmsServiceStatus } from '@/types';

export type WfoNmsChassisListProps = {
    defaultHiddenColumns: TableColumnKeys<NmsServiceListItem> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<NmsServiceListItem>;
    setDataDisplayParam: <
        DisplayParamKey extends keyof DataDisplayParams<NmsServiceListItem>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<NmsServiceListItem>[DisplayParamKey],
    ) => void;
};

export const SurfNmsServicesList = ({
    dataDisplayParams,
    setDataDisplayParam,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.services');
    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;
    const processListQueryVars: GraphqlQueryVariables<NmsServiceListItem> = {
        first: pageSize,
        after: pageIndex * pageSize,
        sortBy: graphQlNmsServicesSortMapper(sortBy),
        query: queryString || undefined,
        filterBy: [
            {
                field: 'status',
                value: FILTER_NON_TERMINATED_VALUE,
            },
        ],
    };

    const { data, isFetching, endpointName } =
        useGetServicesQuery(processListQueryVars);
    const { subscriptions, pageInfo } = data || {};

    const pagination: Pagination = {
        pageSize: pageSize,
        pageIndex: pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
        onChangePage: getPageIndexChangeHandler(setDataDisplayParam),
        onChangeItemsPerPage: getPageSizeChangeHandler(setDataDisplayParam),
    };

    const dataSorting: WfoDataSorting<NmsServiceListItem> = {
        field: sortBy.field,
        sortOrder: sortBy.order,
    };

    const defaultTableColumns: WfoAdvancedTableColumnConfig<NmsServiceListItem> =
        {
            subscriptionId: {
                label: t('subscriptionId'),
                width: '125px',
                columnType: ColumnType.DATA,
                isSortable: true,
                renderData: (value) => <WfoFirstPartUUID UUID={value} />,
                renderTooltip: (value) => value,
            },
            description: {
                columnType: ColumnType.DATA,
                label: t('description'),
                width: '520px',
                isSortable: true,
                renderData: (cellValue, row) => (
                    <Link href={`${PATH_NMS_SERVICES}/${row.subscriptionId}`}>
                        {cellValue}
                    </Link>
                ),
            },
            status: {
                columnType: ColumnType.DATA,
                label: t('status'),
                width: '100px',
                isSortable: true,
                renderData: (cellValue) => (
                    <SurfNmsServiceStatusBadge
                        serviceStatus={(cellValue as NmsServiceStatus) ?? ''}
                    />
                ),
            },
            productType: {
                columnType: ColumnType.DATA,
                label: t('productType'),
                width: '150px',
                isSortable: true,
                renderData: (cellValue) => cellValue,
            },
            customer: {
                columnType: ColumnType.DATA,
                label: t('customer'),
                width: '150px',
                isSortable: true,
                renderData: ({ shortcode }) => (
                    <Link href={`${PATH_NMS_CUSTOMERS}/${shortcode}`}>
                        {shortcode}
                    </Link>
                ),
            },
            note: {
                columnType: ColumnType.DATA,
                label: t('note'),
                width: '300px',
                isSortable: true,
                renderData: (value, row) => (
                    <WfoSubscriptionNoteEdit
                        subscriptionId={row.subscriptionId}
                        endpointName={endpointName}
                        onlyShowOnHover={true}
                        note={value}
                        queryVariables={processListQueryVars}
                    />
                ),
            },
        };

    return (
        <WfoAdvancedTable<NmsServiceListItem>
            data={
                !isFetching
                    ? mapGraphQlSubscriptionsResultToServicesListItems(
                          subscriptions || [],
                      )
                    : []
            }
            tableColumnConfig={defaultTableColumns}
            pagination={pagination}
            dataSorting={[dataSorting]}
            isLoading={isFetching}
            localStorageKey={localStorageKey}
            onUpdateDataSorting={getDataSortHandler(setDataDisplayParam)}
            onUpdateQueryString={getQueryStringHandler(setDataDisplayParam)}
            defaultHiddenColumns={[]}
            queryString={queryString}
        />
    );
};
