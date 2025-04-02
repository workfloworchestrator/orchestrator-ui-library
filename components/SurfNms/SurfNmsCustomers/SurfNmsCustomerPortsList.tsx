import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    DataDisplayParams,
    FilterQuery,
    SortOrder,
    WfoDataSorting,
    WfoError,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    WfoNestedTable,
    mapSubscriptionsToNmsCustomerPortTableColumns,
} from '@/components';
import { SurfCustomerPortServicesTable } from '@/components/SurfNms/SurfNmsCustomers/SurfCustomerPortServicesTable';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    NmsCustomerDetailPortsQueryVariables,
    NmsPortService,
    useGetPortsForCustomerQuery,
} from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomer, NmsCustomerPortTableColumns } from '@/types';
import { paginateData, sortData } from '@/utils/listPageUtils';

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: NmsCustomer;
    alwaysOnFilters?: FilterQuery<NmsCustomerPortTableColumns>[];
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<NmsCustomerPortTableColumns>;
    setDataDisplayParam: <
        DisplayParamKey extends
            keyof DataDisplayParams<NmsCustomerPortTableColumns>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<NmsCustomerPortTableColumns>[DisplayParamKey],
    ) => void;
};

export const NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE: keyof NmsCustomerPortTableColumns =
    'port';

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

    // Todo: this can be removed probably
    const [pageIndex] = useState(0);
    const [pageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting] = useState<WfoDataSorting<NmsCustomerPortTableColumns>>(
        {
            field: NMS_CUSTOMER_DETAIL_PORTS_FIELD_NODE,
            sortOrder: SortOrder.DESC,
        },
    );

    const defaultTableColumns: WfoTableColumnConfig<NmsCustomerPortTableColumns> =
        {
            port: {
                columnType: ColumnType.DATA,
                label: t('port'),
                width: '55px',
            },
            chassis: {
                columnType: ColumnType.DATA,
                label: t('chassis'),
                width: '165px',
            },
            status: {
                columnType: ColumnType.DATA,
                label: t('status'),
                width: '65px',
                renderData: (value) => (
                    <SurfNmsServiceStatusBadge serviceStatus={value} />
                ),
            },
            subscriptionId: {
                columnType: ColumnType.DATA,
                label: t('subscriptionId'),
                width: '100px',
                renderData: (subscriptionId) =>
                    subscriptionId && (
                        <WfoFirstPartUUID UUID={subscriptionId} />
                    ),
            },
            description: {
                columnType: ColumnType.DATA,
                label: t('description'),
                width: '350px',
                renderData: (value, object) => (
                    <Link
                        href={`${PATH_NMS_SERVICES}/${object.subscriptionId}`}
                    >
                        {value}
                    </Link>
                ),
            },
            customerDescription: {
                columnType: ColumnType.DATA,
                label: t('customerDescription'),
            },
            speed: {
                columnType: ColumnType.DATA,
                label: t('speed'),
                width: '100px',
            },
            patch: {
                columnType: ColumnType.DATA,
                label: t('patch'),
                width: '400px',
            },
        };

    const mappedData = data
        ? mapSubscriptionsToNmsCustomerPortTableColumns(data)
        : [];
    const sortedData = sortData(mappedData ? [...mappedData] : [], dataSorting);
    const { pageOfItems } = paginateData<NmsCustomerPortTableColumns>(
        sortedData ? sortedData : [],
        pageIndex,
        pageSize,
    );

    if (error && !data) {
        return <WfoError />;
    }

    return (
        <WfoNestedTable
            data={pageOfItems}
            columnConfig={defaultTableColumns}
            isLoading={isLoading}
            uniqueRowId="subscriptionId"
        >
            {({ services }) => {
                // Todo: remove this mock
                const updatedServices: NmsPortService[] = [
                    ...services,
                    {
                        subscriptionId: 'mockId',
                        customerDescriptions: [
                            {
                                customerId: 'mockId',
                                description: 'mockDescription',
                            },
                        ],
                        description: 'mockDescription',
                        vlanrange: 'mockVlanrange',
                    },
                ];

                return (
                    <>
                        <SurfCustomerPortServicesTable
                            portServices={updatedServices}
                        />
                    </>
                );
            }}
        </WfoNestedTable>
    );
};
