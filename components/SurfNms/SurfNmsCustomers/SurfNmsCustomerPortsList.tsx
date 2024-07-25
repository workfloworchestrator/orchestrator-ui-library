import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Criteria } from '@elastic/eui';
import {
    Customer,
    DataDisplayParams,
    FilterQuery,
    PAGE_SIZES_INCLUDING_SHOW_ALL,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    TableColumnKeys,
    WfoBasicTable,
    WfoDataSorting,
    WfoError,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    mapSubscriptionsToNmsCustomersPortListItems,
} from '@/components';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import {
    NmsCustomerDetailPortsQueryVariables,
    useGetPortsForCustomerQuery,
} from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomerDetailPortsListItem } from '@/types';
import {
    getSortDirectionFromEuiTableSort,
    paginateData,
    sortData,
} from '@/utils/listPageUtils';

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: Customer;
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
    overrideDefaultTableColumns?: (
        defaultTableColumns: WfoTableColumns<NmsCustomerDetailPortsListItem>,
    ) => WfoTableColumns<NmsCustomerDetailPortsListItem>;
};

export const NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE: keyof NmsCustomerDetailPortsListItem =
    'node';
const NMS_CUSTOMER_DETAIL_PORTS_FIELD_DEVICE: keyof NmsCustomerDetailPortsListItem =
    'device';
const NMS_CUSTOMER_DETAIL_PORTS_FIELD_STATUS: keyof NmsCustomerDetailPortsListItem =
    'status';
const NMS_CUSTOMER_DETAIL_PORTS_FIELD_DESCRIPTION: keyof NmsCustomerDetailPortsListItem =
    'description';
const NMS_CUSTOMER_DETAIL_PORTS_FIELD_SPEED: keyof NmsCustomerDetailPortsListItem =
    'speed';
const NMS_CUSTOMER_DETAIL_PORTS_FIELD_PATCH: keyof NmsCustomerDetailPortsListItem =
    'patch';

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

    const defaultTableColumns: WfoTableColumns<NmsCustomerDetailPortsListItem> =
        {
            node: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE,
                name: t('node'),
                width: '250',
                sortable: true,
                filterable: false,
                render: (value, object) => (
                    <Link href={`${PATH_NMS_CHASSIS}/${object.subscriptionId}`}>
                        {value}
                    </Link>
                ),
            },
            device: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_DEVICE,
                name: t('device'),
                sortable: true,
                filterable: false,
                render: (value, object) => (
                    <Link
                        href={`${PATH_SUBSCRIPTIONS}/${object.portSubscriptionId}`}
                    >
                        {value}
                    </Link>
                ),
                width: '100',
            },
            status: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_STATUS,
                name: t('status'),
                width: '75',
                sortable: true,
                filterable: false,
                render: (value) => (
                    <SurfNmsServiceStatusBadge serviceStatus={value} />
                ),
            },
            description: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_DESCRIPTION,
                name: t('description'),
                width: '400',
                sortable: true,
                filterable: false,
            },
            speed: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_SPEED,
                name: t('speed'),
                width: '200',
                sortable: true,
                filterable: false,
            },
            patch: {
                field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_PATCH,
                name: t('patch'),
                width: '300',
                sortable: true,
                filterable: false,
            },
        };

    const onCriteriaChange = ({
        page,
        sort,
    }: Criteria<NmsCustomerDetailPortsListItem>) => {
        if (page) {
            const { index: pageIndex, size: pageSize } = page;
            setPageIndex(pageIndex);
            setPageSize(pageSize);
        }
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromEuiTableSort(sortDirection);
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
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

    const pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: PAGE_SIZES_INCLUDING_SHOW_ALL,
    };

    if (error && !data) {
        return <WfoError />;
    }

    return (
        <>
            <WfoBasicTable<NmsCustomerDetailPortsListItem>
                data={pageOfItems}
                columns={defaultTableColumns}
                pagination={pagination}
                dataSorting={dataSorting}
                isLoading={isLoading}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
                onCriteriaChange={onCriteriaChange}
            />
        </>
    );
};
