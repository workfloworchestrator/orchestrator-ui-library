import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

import { IpPrefixSubscriptionListItem, SortableIpAddress } from '@/types';

const defaultComparator = <T>(a: T, b: T, dataSorting: WfoDataSorting<T>) => {
    const aValue = a[dataSorting.field];
    const bValue = b[dataSorting.field];
    if (aValue === bValue) {
        return 0;
    }
    if (aValue === null || aValue === undefined) {
        return 1;
    }
    if (bValue === null || bValue === undefined) {
        return -1;
    }
    if (aValue > bValue) {
        return dataSorting.sortOrder === SortOrder.ASC ? 1 : -1;
    }
    return dataSorting.sortOrder === SortOrder.ASC ? -1 : 1;
};

const ipAddressComparator = (
    a: SortableIpAddress,
    b: SortableIpAddress,
    dataSorting: WfoDataSorting<IpPrefixSubscriptionListItem>,
) => {
    const aValue = a.ipAdressAsInteger;
    const bValue = b.ipAdressAsInteger;
    if (aValue === bValue) {
        return 0;
    }
    if (aValue > bValue) {
        return dataSorting.sortOrder === SortOrder.ASC ? 1 : -1;
    }
    return dataSorting.sortOrder === SortOrder.ASC ? -1 : 1;
};

export const sortData = <T>(data: T[], dataSorting: WfoDataSorting<T>) => {
    return data?.sort((a: T, b: T) => {
        return defaultComparator(a, b, dataSorting);
    });
};

export const sortIpPrefixSubscriptionListItems = (
    data: IpPrefixSubscriptionListItem[],
    dataSorting: WfoDataSorting<IpPrefixSubscriptionListItem>,
) => {
    return data?.sort(
        (a: IpPrefixSubscriptionListItem, b: IpPrefixSubscriptionListItem) => {
            switch (dataSorting.field) {
                case 'prefix':
                    return ipAddressComparator(a.prefix, b.prefix, dataSorting);
                case 'parent':
                    return ipAddressComparator(a.parent, b.parent, dataSorting);
                default:
                    return defaultComparator(a, b, dataSorting);
            }
        },
    );
};

export const paginateData = <T>(
    data: T[],
    pageIndex: number,
    pageSize: number,
): { pageOfItems: T[]; totalItemCount: number } => {
    if (!pageIndex && !pageSize) {
        return {
            pageOfItems: data,
            totalItemCount: data.length,
        };
    } else {
        const startIndex = pageIndex * pageSize;
        const pageOfItems = data.slice(
            startIndex,
            Math.min(startIndex + pageSize, data.length),
        );
        return {
            pageOfItems,
            totalItemCount: data.length,
        };
    }
};

export const getSortDirectionFromEuiTableSort = (
    sortOrder: 'asc' | 'desc',
): SortOrder => {
    return sortOrder === 'asc' ? SortOrder.ASC : SortOrder.DESC;
};
