import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

export const sortData = <T>(data: T[], dataSorting: WfoDataSorting<T>) => {
    return data?.sort((a: T, b: T) => {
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
) => {
    let pageOfItems;
    if (!pageIndex && !pageSize) {
        pageOfItems = data;
    } else {
        const startIndex = pageIndex * pageSize;
        pageOfItems = data.slice(
            startIndex,
            Math.min(startIndex + pageSize, data.length),
        );
    }
    return {
        pageOfItems,
        totalItemCount: data.length,
    };
};
