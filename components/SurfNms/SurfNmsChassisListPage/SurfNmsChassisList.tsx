import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Pagination } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    GraphQLPageInfo,
    SortOrder,
    TableColumnKeys,
    WfoTableColumns,
    WfoTableWithFilter,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { NmsChassisListItem } from '@/types';

const data: { chassis: NmsChassisListItem[]; pageInfo: GraphQLPageInfo } = {
    chassis: [
        {
            name: 'Asd001B-JNX-01',
            location: 'Asd001B',
        },
        {
            name: 'Asd001B-JNX-02',
            location: 'Asd001B',
        },
        {
            name: 'Asd002A-JNX-01',
            location: 'Asd002A',
        },
        {
            name: 'Asd002B-JNX-02',
            location: 'Asd002B',
        },
        {
            name: 'Asd003A-JNX-01',
            location: 'Asd003A',
        },
        {
            name: 'Asd003B-JNX-02',
            location: 'Asd003B',
        },
        {
            name: 'Asd004A-JNX-01',
            location: 'Asd004A',
        },
        {
            name: 'Asd004B-JNX-02',
            location: 'Asd004B',
        },
        {
            name: 'Asd005A-JNX-01',
            location: 'Asd005A',
        },
        {
            name: 'Asd005B-JNX-02',
            location: 'Asd005B',
        },
    ],
    pageInfo: {
        totalItems: 20,
        hasNextPage: true,
        hasPreviousPage: false,
        startCursor: 1,
        endCursor: 10,
        sortFields: ['name', 'location'],
        filterFields: ['name', 'location'],
    },
};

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
    dataDisplayParams,
    localStorageKey,
}: WfoNmsChassisListProps) => {
    const t = useTranslations('nms.chassis');

    const defaultTableColumns: WfoTableColumns<NmsChassisListItem> = {
        name: {
            field: 'name',
            name: t('name'),
            width: '20%',
            render: (value) => (
                <Link href={`${PATH_NMS_CHASSIS}/${value}`}>{value}</Link>
            ),
        },
        location: {
            field: 'location',
            name: t('location'),
        },
    };

    const { pageSize, pageIndex } = dataDisplayParams;
    const { chassis, pageInfo } = data || {};

    const pagination: Pagination = {
        pageSize: pageSize,
        pageIndex: pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
    };

    return (
        <WfoTableWithFilter<NmsChassisListItem>
            data={chassis}
            tableColumns={defaultTableColumns}
            pagination={pagination}
            dataSorting={{ field: 'name', sortOrder: SortOrder.ASC }}
            isLoading={false}
            localStorageKey={localStorageKey}
            onUpdateDataSort={() => {}}
            onUpdatePage={() => {}}
            onUpdateQueryString={() => {}}
            defaultHiddenColumns={[]}
        />
    );
};
