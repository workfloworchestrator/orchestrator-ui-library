import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import {
    ColumnType,
    WfoGroupedTable,
    WfoLoading,
    WfoFirstPartUUID,
    WfoTableColumnConfig,
    groupData,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ProductType,
    SurfNmsServiceStatusBadge,
    WfoNestedTable,
    WfoTdFullWidth,
    mapNmsPortsToNmsPortTableListItems,
} from '@/components';
import { WfoInnerNestedTable } from '@/components/WfoNestedTable/WfoInnerNestedTable';
import { getWfoNestedTableStyles } from '@/components/WfoNestedTable/styles';
import { PORT_SPEED_VCG } from '@/constants-surf';
import { NmsChassisPort, NmsPortTableColumns } from '@/types';

import { portComparator } from '../utils';
import { SurfActionsTableCell, SurfPortDescription } from './Ports';
import { SurfChassisPortVlanRangesTable } from './SurfChassisPortVlanRangesTable';

export type SurfNmsChassisDetailPortsProps = {
    ports: NmsChassisPort[];
    isFetching: boolean;
};

export const SurfNmsChassisDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    ports,
    isFetching,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const { innerTableStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );

    const columns: WfoTableColumnConfig<NmsPortTableColumns> = {
        port: {
            columnType: ColumnType.DATA,
            label: t('port'),
            width: '120',
            isFilterable: false,
            isSortable: false,
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '50',
            isFilterable: false,
            isSortable: false,
            renderData: (cellValue) => (
                <SurfNmsServiceStatusBadge serviceStatus={cellValue} />
            ),
        },
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '75',
            renderData: (value) => <WfoFirstPartUUID UUID={value} />,
            renderTooltip: (value) => value,
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            isFilterable: false,
            isSortable: false,
            renderData: (value, record) => {
                const isLinkMember =
                    record.productType === ProductType.CORELINK &&
                    record.speed !== PORT_SPEED_VCG;
                return (
                    <SurfPortDescription
                        description={value}
                        isLinkMember={isLinkMember}
                        subscriptionId={record.subscriptionId}
                    />
                );
            },
        },
        speed: {
            columnType: ColumnType.DATA,
            label: t('speed'),
            width: '175',
            isFilterable: false,
            isSortable: false,
        },
        patch: {
            columnType: ColumnType.DATA,
            label: t('patch'),
            isFilterable: false,
            isSortable: false,
        },
        maintenanceModeContextMenu: {
            columnType: ColumnType.CONTROL,
            width: '80px',
            renderControl: ({ subscriptionId, speed, isInMaintenanceMode }) => (
                <SurfActionsTableCell
                    subscriptionId={subscriptionId}
                    speed={speed}
                    isInMaintenanceMode={isInMaintenanceMode}
                />
            ),
        },
    };

    const mappedData = mapNmsPortsToNmsPortTableListItems(ports);
    const sortedData = mappedData.toSorted((left, right) =>
        portComparator(left.port, right.port),
    );

    // Grouped Data POC
    type TestData = {
        testName: string;
        testGroup: string;
    };

    const testData: TestData[] = [
        {
            testName: 'Test 1',
            testGroup: 'Group 1',
        },
        {
            testName: 'Test 2',
            testGroup: 'Group 1',
        },
        {
            testName: 'Test 3',
            testGroup: 'Group 2',
        },
        {
            testName: 'Test 4',
            testGroup: 'Group 2',
        },
    ];

    const groupedData = groupData(testData, [(data) => data.testGroup]);

    const groupedTableColumnConfig: WfoTableColumnConfig<TestData> = {
        testName: {
            columnType: ColumnType.DATA,
            label: 'Test Name',
        },
        testGroup: {
            columnType: ColumnType.DATA,
            label: 'Test Group',
        },
    };

    return (
        <>
            {/*<h1>Test</h1>*/}
            {/*/!* Grouped table need more margin left *!/*/}
            {/*<WfoNestedTable*/}
            {/*    data={sortedData}*/}
            {/*    columnConfig={columns}*/}
            {/*    isLoading={isFetching}*/}
            {/*    uniqueRowId="port"*/}
            {/*>*/}
            {/*    /!*{(row) => (*!/*/}
            {/*    /!*    <WfoTdFullWidth>*!/*/}
            {/*    /!*        <WfoGroupedTable*!/*/}
            {/*    /!*            data={groupedData}*!/*/}
            {/*    /!*            columnConfig={groupedTableColumnConfig}*!/*/}
            {/*    /!*            groupNameLabel="Test Data"*!/*/}
            {/*    /!*            isLoading={false}*!/*/}
            {/*    /!*            css={innerTableStyle}*!/*/}
            {/*    /!*        />*!/*/}
            {/*    /!*    </WfoTdFullWidth>*!/*/}
            {/*    /!*)}*!/*/}
            {/*    {(row) => (*/}
            {/*        <WfoInnerNestedTable*/}
            {/*            data={groupedData}*/}
            {/*            columnConfig={groupedTableColumnConfig}*/}
            {/*            groupNameLabel="Test Data"*/}
            {/*            isLoading={false}*/}
            {/*            css={innerTableStyle}*/}
            {/*        />*/}
            {/*    )}*/}
            {/*</WfoNestedTable>*/}

            {/*<div>------------</div>*/}
            <EuiSpacer size="xl" />
            <WfoNestedTable
                data={sortedData}
                columnConfig={columns}
                isLoading={isFetching}
                uniqueRowId="port"
            >
                {(row) => (
                    <SurfChassisPortVlanRangesTable
                        key={row.port}
                        subscriptionId={row.subscriptionId}
                    />
                )}
            </WfoNestedTable>
        </>
    );
};
