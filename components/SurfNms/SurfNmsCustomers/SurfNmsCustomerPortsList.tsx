import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiCallOut, EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    DataDisplayParams,
    FilterQuery,
    PAGE_SIZES_INCLUDING_SHOW_ALL,
    Pagination,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoError,
    WfoFirstPartUUID,
    WfoTable,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    mapSubscriptionsToNmsCustomersPortListItems,
} from '@/components';
import { PATH_NMS_CHASSIS, PATH_NMS_SERVICES } from '@/constants-surf';
import {
    NmsCustomerDetailPortsQueryVariables,
    useGetPortsForCustomerQuery,
} from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomer, NmsCustomerDetailPortsListItem } from '@/types';
import { paginateData, sortData } from '@/utils/listPageUtils';

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: NmsCustomer;
    alwaysOnFilters?: FilterQuery<NmsCustomerDetailPortsListItem>[];
    defaultHiddenColumns:
        | TableColumnKeys<NmsCustomerDetailPortsListItem>
        | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<NmsCustomerDetailPortsListItem>;
    setDataDisplayParam: <
        DisplayParamKey extends
            keyof DataDisplayParams<NmsCustomerDetailPortsListItem>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<NmsCustomerDetailPortsListItem>[DisplayParamKey],
    ) => void;
};

export const NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE: keyof NmsCustomerDetailPortsListItem =
    'node';

export const SurfNmsCustomerPortsList = ({
    currentCustomer,
    dataDisplayParams,
}: WfoNmsCustomerPortsListProps) => {
    const t = useTranslations('nms.customers.detail.ports');
    const graphqlQueryVariables: NmsCustomerDetailPortsQueryVariables = {
        customerId: currentCustomer?.customerId ?? '',
    };
    const { data, isLoading, error } = useGetPortsForCustomerQuery(
        graphqlQueryVariables,
        { skip: !currentCustomer },
    );

    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<NmsCustomerDetailPortsListItem>
    >({
        field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE,
        sortOrder: SortOrder.DESC,
    });

    const defaultTableColumns: WfoTableColumnConfig<NmsCustomerDetailPortsListItem> =
        {
            node: {
                columnType: ColumnType.DATA,
                label: t('node'),
                width: '200px',
                isSortable: true,
                renderData: (value, object) => (
                    <Link href={`${PATH_NMS_CHASSIS}/${object.subscriptionId}`}>
                        {value}
                    </Link>
                ),
            },
            device: {
                columnType: ColumnType.DATA,
                label: t('device'),
                isSortable: true,
                width: '75px',
            },
            status: {
                columnType: ColumnType.DATA,
                label: t('status'),
                width: '75px',
                isSortable: true,
                renderData: (value) => (
                    <SurfNmsServiceStatusBadge serviceStatus={value} />
                ),
            },
            subscriptionId: {
                columnType: ColumnType.DATA,
                label: t('subscriptionId'),
                width: '100px',
                renderData: (_, { portSubscriptionId }) =>
                    portSubscriptionId && (
                        <WfoFirstPartUUID UUID={portSubscriptionId} />
                    ),
                renderTooltip: (_, row) => row.portSubscriptionId,
            },
            description: {
                columnType: ColumnType.DATA,
                label: t('description'),
                width: '400px',
                isSortable: true,
                renderData: (value, object) => (
                    <Link
                        href={`${PATH_NMS_SERVICES}/${object.portSubscriptionId}`}
                    >
                        {value}
                    </Link>
                ),
            },
            speed: {
                columnType: ColumnType.DATA,
                label: t('speed'),
                width: '175px',
                isSortable: true,
            },
            patch: {
                columnType: ColumnType.DATA,
                label: t('patch'),
                width: '400px',
                isSortable: true,
            },
        };

    const mappedData = data
        ? mapSubscriptionsToNmsCustomersPortListItems(data)
        : [];
    const sortedData = sortData(mappedData ? [...mappedData] : [], dataSorting);
    const { pageOfItems, totalItemCount } =
        paginateData<NmsCustomerDetailPortsListItem>(
            sortedData ? sortedData : [],
            pageIndex,
            pageSize,
        );

    const pagination: Pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: PAGE_SIZES_INCLUDING_SHOW_ALL,
        onChangePage: setPageIndex,
        onChangeItemsPerPage: setPageSize,
    };

    if (error && !data) {
        return <WfoError />;
    }

    return (
        <>
            <EuiCallOut
                title="Not yet available - Work in progress"
                color="warning"
                iconType="warning"
            />
            <EuiSpacer />
            <WfoTable
                data={pageOfItems}
                columnConfig={defaultTableColumns}
                pagination={pagination}
                dataSorting={[dataSorting]}
                isLoading={isLoading}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
            />
        </>
    );
};
