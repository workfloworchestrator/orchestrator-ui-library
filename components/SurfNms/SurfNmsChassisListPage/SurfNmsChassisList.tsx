import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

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
import { getChassisNameFromSubscriptionDescription } from '@/components/SurfNms/utils';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import {
    NmsChassisResponse,
    useGetChassisQuery,
} from '@/rtk/endpoints/nmsChassis';
import { NmsChassisDetail, NmsChassisListItem } from '@/types';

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

export const SurfNmsChassisList = ({
    alwaysOnFilters,
    dataDisplayParams,
    setDataDisplayParam,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.chassis');

    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;

    const processListQueryVars = {
        first: pageSize,
        after: pageIndex * pageSize,
        sortBy: graphQlNmsChassisSortMapper(sortBy),
        filterBy: graphQlNmsChassisFilterMapper(alwaysOnFilters),
        query: queryString || undefined,
    };

    const query = useGetChassisQuery(processListQueryVars);
    const { data: chassisData, isFetching } = query;
    const { chassis, pageInfo } = chassisData || {};

    const defaultTableColumns: WfoAdvancedTableColumnConfig<NmsChassisListItem> =
        {
            description: {
                columnType: ColumnType.DATA,
                label: t('chassisName'),
                width: '350px',
                isSortable: true,
                renderData: (value) => {
                    const chassisName =
                        getChassisNameFromSubscriptionDescription(value);
                    return (
                        <Link href={`${PATH_NMS_CHASSIS}/${chassisName}`}>
                            {chassisName}
                        </Link>
                    );
                },
            },
            chassisType: {
                columnType: ColumnType.DATA,
                label: t('chassisType'),
                width: '175px',
                renderData: (_, row) => {
                    const chassisName =
                        getChassisNameFromSubscriptionDescription(
                            row['description'],
                        );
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
                    const chassisName =
                        getChassisNameFromSubscriptionDescription(
                            row['description'],
                        );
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
                renderData: (value) => value,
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
                        graphqlQueryVariables={processListQueryVars}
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
