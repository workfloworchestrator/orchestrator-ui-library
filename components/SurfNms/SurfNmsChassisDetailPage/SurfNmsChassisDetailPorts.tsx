import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiSpacer } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    WfoError,
    WfoLoading,
    WfoTableColumns,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components';
import { mapNmsPortsToNmsPortTableListItems } from '@/components';
import { WfoExpandableRowTable } from '@/components';
import { useGetPortsForChassisQuery } from '@/rtk';
import {
    ExpandedRowParams,
    NmsPortTableColumns,
    NmsServiceStatus,
} from '@/types';

import {
    NmsPortTableExpandedRowColumns,
    SurfChassisPortVlanRangesTable,
} from './SurfChassisPortVlanRangesTable';

export type SurfNmsChassisDetailPortsProps = {
    chassisName: string;
};

export const SurfNmsChassisDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    chassisName,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const { data, isFetching, error } = useGetPortsForChassisQuery(
        {
            chassisName: chassisName,
        },
        { skip: !chassisName },
    );

    if (error) {
        return (
            <>
                <EuiSpacer />
                <WfoError />
                <EuiSpacer />
                {/* @ts-ignore TODO add error type to graphql responses from federation*/}
                <p>{error.message}</p>
            </>
        );
    }
    if (!data) {
        return <WfoLoading />;
    }

    const columns: WfoTableColumns<NmsPortTableColumns> = {
        subscriptionId: {
            field: 'subscriptionId',
            name: t('subscriptionId'),
            width: '0',
            filterable: false,
            sortable: false,
            render: () => <></>,
        },
        name: {
            field: 'name',
            name: t('name'),
            width: '120',
            filterable: false,
            sortable: false,
        },
        status: {
            field: 'status',
            name: t('status'),
            width: '120',
            filterable: false,
            sortable: false,
            render: (cellValue) => (
                <SurfNmsServiceStatusBadge
                    serviceStatus={cellValue as NmsServiceStatus}
                />
            ),
        },
        description: {
            field: 'description',
            name: t('description'),
            filterable: false,
            sortable: false,
            render: (value, record) => (
                <Link href={`${PATH_SUBSCRIPTIONS}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
        speed: {
            field: 'speed',
            name: t('speed'),
            width: '175',
            filterable: false,
            sortable: false,
        },
        patch: {
            field: 'patch',
            name: t('patch'),
            filterable: false,
            sortable: false,
        },
    };

    const expandedRowColumns: WfoTableColumns<NmsPortTableExpandedRowColumns> =
        {
            vlanRange: {
                field: 'vlanRange',
                name: t('vlanRange'),
                width: '150',
                filterable: false,
                sortable: false,
                render: () => 'Example VLAN Range',
            },
            status: {
                field: 'status',
                name: t('status'),
                width: '150',
                filterable: false,
                sortable: false,
                render: () => 'Example status',
            },
            description: {
                field: 'description',
                name: t('description'),
                filterable: false,
                sortable: false,
                render: () => 'Example description',
            },
        };

    const renderExpandedRow = ({
        columns,
        customTableStyle,
        extraData,
    }: ExpandedRowParams<
        NmsPortTableExpandedRowColumns,
        NmsPortTableColumns
    >) => (
        <SurfChassisPortVlanRangesTable
            columns={columns}
            customTableStyle={customTableStyle}
            extraData={extraData}
        />
    );

    if (!chassisName || Array.isArray(chassisName)) {
        return <WfoError />;
    }

    return (
        <>
            <EuiSpacer />
            <WfoExpandableRowTable<
                NmsPortTableColumns,
                NmsPortTableExpandedRowColumns
            >
                data={mapNmsPortsToNmsPortTableListItems(data)}
                columns={columns}
                expandedRowColumns={expandedRowColumns}
                isLoading={isFetching}
                renderExpandedRow={renderExpandedRow}
                itemId={'name' as keyof NmsPortTableColumns & object} //TODO Fix typing when merging with GroupedTable's implementation
            />
        </>
    );
};
