import React, { FC } from 'react';
import { SurfNmsServiceStatusBadge, WfoInnerTable } from '@/components';
import { ColumnType, WfoTableColumnConfig } from '@orchestrator-ui/orchestrator-ui-components';
import Link from 'next/link';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { NmsPortService } from '@/rtk/endpoints/portsForCustomer';
import { NmsCustomerPortServicesColumns, NmsServiceStatus } from '@/types';

export type SurfCustomerPortServicesTableProps = {
    portServices: NmsPortService[]
}

export const SurfCustomerPortServicesTable: FC<SurfCustomerPortServicesTableProps> = ({
    portServices
                                                                                      }) => {

    // Todo translations
    const columnConfig: WfoTableColumnConfig<NmsCustomerPortServicesColumns> = {
        vlanrange: {
            columnType: ColumnType.DATA,
            // label: t('vlanRange'),
            label: 'VLAN Range',
            width: '125px',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            // label: t('status'),
            label: 'Status',
            width: '100px',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        description: {
            columnType: ColumnType.DATA,
            // label: t('description'),
            label: 'Description',
            // Squeezes all columns to the left, solving spacing problems with the expand button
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
            // label: t('todo'),
            label: 'Customer Description',
            width: '100%',
            isFilterable: false,
            isSortable: false,
            // Todo: apply propper filtering
            renderData: (value) => value[0].description ?? 'no description',
        }
    };

    // Todo move inline mapper to function
    return (
        <WfoInnerTable
            data={portServices.map((t):NmsCustomerPortServicesColumns => ({
                vlanrange: t.vlanrange,
                status: NmsServiceStatus.NOT_AVAILABLE,
                subscriptionId: t.subscriptionId,
                description: t.description,
                customerDescriptions: t.customerDescriptions,
            }))}
            columnConfig={columnConfig}
        />
    );
};
