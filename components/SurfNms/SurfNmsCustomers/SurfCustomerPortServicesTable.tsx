import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge, WfoInnerTable } from '@/components';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsPortService } from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomerPortServicesColumns, NmsServiceStatus } from '@/types';

export type SurfCustomerPortServicesTableProps = {
    customerId: string;
    portServices: NmsPortService[];
};

export const SurfCustomerPortServicesTable: FC<
    SurfCustomerPortServicesTableProps
> = ({ portServices, customerId }) => {
    const t = useTranslations('nms.customers.detail.ports');

    const columnConfig: WfoTableColumnConfig<NmsCustomerPortServicesColumns> = {
        vlanRange: {
            columnType: ColumnType.DATA,
            label: t('vlanRange'),
            width: '150px',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '65px',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            width: '350px',
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        customerDescriptions: {
            columnType: ColumnType.DATA,
            label: t('customerDescription'),
            width: '100%',
            isFilterable: false,
            isSortable: false,
            renderData: (customerDescriptions) =>
                customerDescriptions.find((cd) => cd.customerId === customerId)
                    ?.description ?? '',
        },
    };

    const portServicesWithStatus: NmsCustomerPortServicesColumns[] =
        portServices.map(
            (t): NmsCustomerPortServicesColumns => ({
                vlanRange: t.vlanRange,
                status: NmsServiceStatus.NOT_AVAILABLE,
                subscriptionId: t.subscriptionId,
                description: t.description,
                customerDescriptions: t.customerDescriptions,
            }),
        );

    return (
        <WfoInnerTable
            data={portServicesWithStatus}
            columnConfig={columnConfig}
        />
    );
};
