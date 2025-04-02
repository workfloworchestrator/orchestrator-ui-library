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

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: NmsCustomer;
    alwaysOnFilters?: FilterQuery<NmsCustomerPortTableColumns>[];
    localStorageKey: string;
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
}: WfoNmsCustomerPortsListProps) => {
    const t = useTranslations('nms.customers.detail.ports');
    const graphqlQueryVariables: NmsCustomerDetailPortsQueryVariables = {
        customerId: currentCustomer?.customerId ?? '',
    };

    const { data, isLoading, error } = useGetPortsForCustomerQuery(
        graphqlQueryVariables,
        { skip: !currentCustomer },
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

    if ((error && !data) || !currentCustomer?.customerId) {
        return <WfoError />;
    }

    return (
        <WfoNestedTable
            data={mappedData}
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
                                customerId:
                                    '025a376f-0d11-e511-80d0-005056956c1a',
                                description: 'AMPATH customer description',
                            },
                        ],
                        description: 'mockDescription',
                        vlanrange: 'mockVlanrange',
                    },
                ];

                return (
                    <SurfCustomerPortServicesTable
                        customerId={currentCustomer.customerId}
                        portServices={updatedServices}
                    />
                );
            }}
        </WfoNestedTable>
    );
};
