import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiFlexGroup, EuiFlexItem, EuiIcon, EuiToolTip } from '@elastic/eui';
import {
    ColumnType,
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    Pagination,
    TableColumnKeys,
    UseQuery,
    WfoAdvancedTable,
    WfoAdvancedTableColumnConfig,
    WfoDataSorting,
    WfoSubscriptionStatusBadge,
    getDataSortHandler,
    getPageIndexChangeHandler,
    getPageSizeChangeHandler,
    getQueryStringHandler,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsChassisNoteEdit } from '@/components/SurfNms/SurfNmsChassis/SurfNmsChassisNoteEdit';
import {
    graphQlNmsChassisFilterMapper,
    graphQlNmsChassisSortMapper,
    mapGraphQlSubscriptionsResultToChassisListItems,
} from '@/components/SurfNms/nmsObjectMappers';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import {
    NmsChassisResponse,
    useGetChassisQuery,
} from '@/rtk/endpoints/nmsChassis';
import { NmsChassisDetail, NmsChassisListItem } from '@/types';
import { formatImsLocationId } from '@/utils';

import { SurfNmsGnmiFieldsChassisDetail } from '../SurfNmsGnmiFields';

export type WfoNmsChassisListProps = {
    alwaysOnFilters?: FilterQuery<NmsChassisListItem>[];
    defaultHiddenColumns: TableColumnKeys<NmsChassisListItem> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<NmsChassisListItem>;
    setDataDisplayParam: <
        DisplayParamKey extends keyof DataDisplayParams<NmsChassisListItem>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<NmsChassisListItem>[DisplayParamKey],
    ) => void;
};

export const getChassisListQueryVariables = (
    dataDisplayParams: DataDisplayParams<NmsChassisListItem>,
    alwaysOnFilters?: FilterQuery<NmsChassisListItem>[],
) => ({
    first: dataDisplayParams.pageSize,
    after: dataDisplayParams.pageIndex * dataDisplayParams.pageSize,
    sortBy: graphQlNmsChassisSortMapper(dataDisplayParams.sortBy),
    filterBy: graphQlNmsChassisFilterMapper(alwaysOnFilters),
    query: dataDisplayParams.queryString || undefined,
});

const MaintenanceModeBadge = () => {
    const t = useTranslations('nms.chassis');

    return (
        <EuiFlexItem grow={false}>
            <EuiToolTip content={t('maintenanceMode.tooltip')}>
                <EuiIcon
                    type="warning"
                    color="warning"
                    aria-label={t('maintenanceMode.tooltip')}
                />
            </EuiToolTip>
        </EuiFlexItem>
    );
};

export const SurfNmsChassisList = ({
    alwaysOnFilters,
    dataDisplayParams,
    setDataDisplayParam,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.chassis');

    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;

    const nodeListQueryVars = getChassisListQueryVariables(
        dataDisplayParams,
        alwaysOnFilters,
    );

    const query = useGetChassisQuery(nodeListQueryVars);
    const { data: chassisData, isFetching } = query;
    const { chassis, pageInfo } = chassisData || {};

    const defaultTableColumns: WfoAdvancedTableColumnConfig<NmsChassisListItem> =
        {
            nsoDeviceId: {
                columnType: ColumnType.DATA,
                label: t('chassisName'),
                width: '350px',
                isSortable: true,
                renderData: (chassisName, row) => {
                    return (
                        <EuiFlexGroup gutterSize="xs" alignItems="center">
                            {row.maintenanceMode && <MaintenanceModeBadge />}
                            <Link href={`${PATH_NMS_CHASSIS}/${chassisName}`}>
                                {chassisName}
                            </Link>
                        </EuiFlexGroup>
                    );
                },
            },
            nodeRole: {
                columnType: ColumnType.DATA,
                label: t('nodeRole'),
                width: '150px',
                renderData: (value) => value?.toLowerCase(),
            },
            chassisType: {
                columnType: ColumnType.DATA,
                label: t('chassisType'),
                width: '175px',
                renderData: (_, row) => {
                    const chassisName = row['nsoDeviceId'];
                    return (
                        <SurfNmsGnmiFieldsChassisDetail
                            field={'chassisType'}
                            chassisName={chassisName}
                        />
                    );
                },
            },
            softwareVersion: {
                columnType: ColumnType.DATA,
                label: t('softwareVersion'),
                width: '175px',
                renderData: (_, row) => {
                    const chassisName = row['nsoDeviceId'];
                    return (
                        <SurfNmsGnmiFieldsChassisDetail
                            field={'softwareVersion'}
                            chassisName={chassisName}
                        />
                    );
                },
            },
            location: {
                columnType: ColumnType.DATA,
                width: '200px',
                label: t('location'),
                renderData: (value) => formatImsLocationId(value),
            },
            status: {
                columnType: ColumnType.DATA,
                label: t('status'),
                width: '175px',
                isSortable: true,
                renderData: (value) => (
                    <WfoSubscriptionStatusBadge status={value} />
                ),
            },
            note: {
                columnType: ColumnType.DATA,
                label: t('note'),
                width: '270px',
                isSortable: true,
                renderData: (value, row) => (
                    <SurfNmsChassisNoteEdit
                        subscriptionId={row.subscriptionId}
                        onlyShowOnHover={true}
                        useQuery={
                            useGetChassisQuery as unknown as UseQuery<
                                NmsChassisResponse,
                                NmsChassisDetail
                            >
                        }
                        graphqlQueryVariables={nodeListQueryVars}
                    />
                ),
            },
        };

    const pagination: Pagination = {
        pageSize,
        pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
        onChangePage: getPageIndexChangeHandler(setDataDisplayParam),
        onChangeItemsPerPage: getPageSizeChangeHandler(setDataDisplayParam),
    };

    const dataSorting: WfoDataSorting<NmsChassisListItem> = {
        field: sortBy.field,
        sortOrder: sortBy.order,
    };

    const mappedData = mapGraphQlSubscriptionsResultToChassisListItems(
        chassis ?? [],
    );

    return (
        <WfoAdvancedTable<NmsChassisListItem>
            data={!isFetching ? mappedData : []}
            tableColumnConfig={defaultTableColumns}
            pagination={pagination}
            dataSorting={[dataSorting]}
            isLoading={isFetching}
            localStorageKey={localStorageKey}
            onUpdateDataSorting={getDataSortHandler(setDataDisplayParam)}
            onUpdateQueryString={getQueryStringHandler(setDataDisplayParam)}
            defaultHiddenColumns={[]}
            queryString={queryString}
        />
    );
};
