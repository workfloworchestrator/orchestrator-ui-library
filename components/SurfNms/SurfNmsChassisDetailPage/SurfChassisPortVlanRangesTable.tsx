import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    ColumnType,
    WfoTableColumnConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    WfoTableDataNestedRows,
    mapNmsSubscriptionToNmsVlanListItems,
} from '@/components';
import { NON_TERMINATED_SUBSCRIPTION_STATUSES } from '@/components/SurfNms/constants';
import { WfoInnerTable } from '@/components/WfoNestedTable/WfoInnerTable';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    VlansForPortSubscriptionQueryVariables,
    useGetVlansForPortSubscriptionQuery,
} from '@/rtk/endpoints/vlanRangesForPort';
import { NmsPortTableColumns } from '@/types';

export type NmsPortTableExpandedRowColumns = Pick<
    NmsPortTableColumns,
    'description' | 'status'
> & {
    vlanRange: string;
    subscriptionId?: string;
    inUseBy: NmsPortTableExpandedRowColumns[];
};

export type SurfChassisPortVlanRangesTableProps = {
    subscriptionId: string;
};

export const SurfChassisPortVlanRangesTable = ({
    subscriptionId,
}: SurfChassisPortVlanRangesTableProps) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const graphqlQueryVariables: VlansForPortSubscriptionQueryVariables = {
        id: subscriptionId,
        inUseBySubscriptionStatusFilter:
            NON_TERMINATED_SUBSCRIPTION_STATUSES.join(','),
    };

    const { data, isLoading } = useGetVlansForPortSubscriptionQuery(
        graphqlQueryVariables,
    );

    const mappedData = mapNmsSubscriptionToNmsVlanListItems(data);

    const columnConfig: WfoTableColumnConfig<NmsPortTableExpandedRowColumns> = {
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
            width: '150px',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => (
                <Link href={`${PATH_NMS_SERVICES}/${record.subscriptionId}`}>
                    {value}
                </Link>
            ),
        },
    };

    // Todo: Demo / Dev purpose, remove before PR
    // Expandable Table POC -----------------------------------------------------
    // type TestType = {
    //     testName: string;
    //     testUniqueId: string;
    //     inUseBy: TestType[];
    // };
    // const testData: TestType[] = [
    //     {
    //         testName: 'Test 1',
    //         testUniqueId: 'row1',
    //         inUseBy: [],
    //     },
    //     {
    //         testName: 'Test 2',
    //         testUniqueId: 'row2',
    //         inUseBy: [
    //             {
    //                 testName: 'Test 2.1',
    //                 testUniqueId: 'row2.1',
    //                 inUseBy: [],
    //             },
    //             {
    //                 testName: 'Test 2.2',
    //                 testUniqueId: 'row2.2',
    //                 inUseBy: [
    //                     {
    //                         testName: 'Test 2.2.1',
    //                         testUniqueId: 'row2.2.1',
    //                         inUseBy: [],
    //                     },
    //                     {
    //                         testName: 'Test 2.2.2',
    //                         testUniqueId: 'row2.2.2',
    //                         inUseBy: [
    //                             {
    //                                 testName: 'Test 2.2.2.1',
    //                                 testUniqueId: 'row2.2.2.1',
    //                                 inUseBy: [
    //                                     {
    //                                         testName: 'Test 2.2.2.1.1',
    //                                         testUniqueId: 'row2.2.2.1.1',
    //                                         inUseBy: [],
    //                                     },
    //                                 ],
    //                             },
    //                         ],
    //                     },
    //                 ],
    //             },
    //             {
    //                 testName: 'Test 2.3',
    //                 testUniqueId: 'row2.3',
    //                 inUseBy: [],
    //             },
    //         ],
    //     },
    // ];
    // const testColConfig: WfoTableColumnConfig<TestType> = {
    //     testName: {
    //         columnType: ColumnType.DATA,
    //         label: 'Test Name',
    //     },
    //     testUniqueId: {
    //         columnType: ColumnType.DATA,
    //         label: 'Test Unique Id',
    //     },
    //     inUseBy: {
    //         columnType: ColumnType.DATA,
    //         label: 'In Use By',
    //         renderData: (cellValue) => `${cellValue.length} items`,
    //     },
    // };

    // generate the "uniqueRowIdToExpandedRowMap" based on it data
    // const uniqueRowIdToExpandedRowMap = testData.map((d) => [
    //     d.testUniqueId,
    //     <>
    //         {testData
    //             .filter((value) => value.testUniqueId === d.testUniqueId)
    //             .map((value) => (
    //                 <WfoTableDataNestedRows
    //                     key={value.testUniqueId}
    //                     data={value.inUseBy}
    //                     columnConfig={testColConfig}
    //                     uniqueRowId="testUniqueId"
    //                     nestingLevel={1}
    //                     getNestedRows={(row) => row.inUseBy}
    //                 />
    //             ))}
    //     </>,
    // ]);

    const uniqueRowIdToExpandedRowMap = mappedData.map((dataRow) => [
        dataRow.subscriptionId,
        <>
            {mappedData
                .filter(
                    (value) => value.subscriptionId === dataRow.subscriptionId,
                )
                .map((value) => (
                    <WfoTableDataNestedRows
                        key={value.subscriptionId}
                        data={value.inUseBy}
                        columnConfig={columnConfig}
                        uniqueRowId="subscriptionId"
                        getNestedRows={(row) => row.inUseBy}
                    />
                ))}
        </>,
    ]);

    return (
        <WfoInnerTable
            data={mappedData}
            columnConfig={columnConfig}
            isLoading={isLoading}
            rowExpandingConfiguration={{
                uniqueRowId: 'subscriptionId',
                uniqueRowIdToExpandedRowMap: Object.fromEntries(
                    uniqueRowIdToExpandedRowMap,
                ),
            }}
        />
    );
};
