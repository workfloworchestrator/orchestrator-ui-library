import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Pagination } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    TableColumnKeys,
    WfoDataSorting,
    WfoTableColumns,
    WfoTableWithFilter,
    getDataSortHandler,
    getPageChangeHandler,
    getQueryStringHandler,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    graphQlNmsChassisFilterMapper,
    graphQlNmsChassisSortMapper,
    mapGraphQlSubscriptionsResultToChassisListItems,
} from '@/components/SurfNms/nmsObjectMappers';
import { getChassisNameFromSubscriptionDescription } from '@/components/SurfNms/utils';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { useGetChassisQuery } from '@/rtk/endpoints/nmsChassis';
import { NmsChassisListItem } from '@/types';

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
    overrideDefaultTableColumns?: (
        defaultTableColumns: WfoTableColumns<NmsChassisListItem>,
    ) => WfoTableColumns<NmsChassisListItem>;
};

export const SurfNmsChassisList = ({
    alwaysOnFilters,
    dataDisplayParams,
    setDataDisplayParam,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.chassis');

    const defaultTableColumns: WfoTableColumns<NmsChassisListItem> = {
        description: {
            field: 'description',
            name: t('chassisName'),
            width: '20%',
            sortable: true,
            render: (value) => {
                const chassisName =
                    getChassisNameFromSubscriptionDescription(value);
                return (
                    <Link href={`${PATH_NMS_CHASSIS}/${chassisName}`}>
                        {chassisName}
                    </Link>
                );
            },
        },
        location: {
            field: 'location',
            name: t('location'),
            sortable: false,
            render: (value) => value,
        },
        status: {
            field: 'status',
            name: t('status'),
        },
        note: {
            field: 'note',
            name: t('note'),
            sortable: false,
            render: (value) => value,
        },
    };

    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;

    const processListQueryVars = {
        first: pageSize,
        after: pageIndex * pageSize,
        sortBy: graphQlNmsChassisSortMapper(sortBy),
        filterBy: graphQlNmsChassisFilterMapper(alwaysOnFilters),
        query: queryString || undefined,
    };

    const { data: chassisData, isFetching } =
        useGetChassisQuery(processListQueryVars);
    const { chassis, pageInfo } = chassisData || {};

    const pagination: Pagination = {
        pageSize,
        pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
    };

    const dataSorting: WfoDataSorting<NmsChassisListItem> = {
        field: sortBy.field,
        sortOrder: sortBy.order,
    };

    const mappedData = mapGraphQlSubscriptionsResultToChassisListItems(
        chassis ?? [],
    );

    return (
        <WfoTableWithFilter<NmsChassisListItem>
            data={!isFetching ? mappedData : []}
            tableColumns={defaultTableColumns}
            pagination={pagination}
            dataSorting={dataSorting}
            isLoading={isFetching}
            localStorageKey={localStorageKey}
            onUpdateDataSort={getDataSortHandler(setDataDisplayParam)}
            onUpdatePage={getPageChangeHandler(setDataDisplayParam)}
            onUpdateQueryString={getQueryStringHandler(setDataDisplayParam)}
            defaultHiddenColumns={[]}
            queryString={queryString}
        />
    );
};
