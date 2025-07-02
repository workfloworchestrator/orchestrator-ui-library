import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    CustomerWithSubscriptionCount,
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
    useGetPortsForCustomerQuery,
} from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomerPortTableColumns } from '@/types';
import { sortPortListItems } from '@/utils';

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: CustomerWithSubscriptionCount;
};

export const PORT_FIELD: keyof NmsCustomerPortTableColumns = 'port';

export const SurfNmsCustomerPortsList = ({
    currentCustomer,
}: WfoNmsCustomerPortsListProps) => {
    const t = useTranslations('nms.customers.detail.ports');
    const graphqlQueryVariables: NmsCustomerDetailPortsQueryVariables = {
        customerId: currentCustomer?.customerId ?? '',
    };
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<NmsCustomerPortTableColumns>
    >({
        field: 'chassis',
        sortOrder: SortOrder.ASC,
    });

    const { data, isLoading, error } = useGetPortsForCustomerQuery(
        graphqlQueryVariables,
        { skip: !currentCustomer },
    );

    const defaultTableColumns: WfoTableColumnConfig<NmsCustomerPortTableColumns> =
        {
            port: {
                columnType: ColumnType.DATA,
                label: t('port'),
                width: '65px',
                isSortable: true,
            },
            chassis: {
                columnType: ColumnType.DATA,
                label: t('chassis'),
                width: '165px',
                isSortable: true,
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
                width: '150px',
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

    const sortedData = sortPortListItems(
        mappedData ? [...mappedData] : [],
        dataSorting,
    );

    if ((error && !data) || !currentCustomer?.customerId) {
        return <WfoError />;
    }

    return (
        <>
            <EuiSpacer />
            <WfoNestedTable
                data={sortedData}
                columnConfig={defaultTableColumns}
                isLoading={isLoading}
                uniqueRowId="subscriptionId"
                dataSorting={[dataSorting]}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
                canExpandPredicate={({ services }) => services.length > 0}
            >
                {({ services }) => (
                    <SurfCustomerPortServicesTable
                        customerId={currentCustomer.customerId}
                        portServices={services}
                    />
                )}
            </WfoNestedTable>
        </>
    );
};
