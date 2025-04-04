import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    CustomerWithSubscriptionCount,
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

export type WfoNmsCustomerPortsListProps = {
    currentCustomer?: CustomerWithSubscriptionCount;
};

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
        <>
            <EuiSpacer />
            <WfoNestedTable
                data={mappedData}
                columnConfig={defaultTableColumns}
                isLoading={isLoading}
                uniqueRowId="subscriptionId"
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
