import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

export const sortData = <T>(data: T[], dataSorting: WfoDataSorting<T>) => {
    return data?.toSorted((a: T, b: T) => {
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
    });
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
