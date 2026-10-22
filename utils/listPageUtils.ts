import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    LIR_PREFIX_FIELD_PARENT,
    LIR_PREFIX_FIELD_PREFIX,
    PORT_FIELD,
} from '@/components';
import {
    SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT,
    SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE,
} from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/SurfImpactTable';
import {
    ImpactTableColumns,
    IpPrefixSubscriptionListItem,
    NmsCustomerPortTableColumns,
    NmsPortTableColumns,
    SortableColumn,
} from '@/types';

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

export const portComparator = (
    leftPort: string,
    rightPort: string,
    sortOrder?: SortOrder,
) => {
    if (sortOrder === SortOrder.DESC) {
        return rightPort.localeCompare(leftPort, undefined, {
            numeric: true,
            sensitivity: 'base',
        });
    }
    return leftPort.localeCompare(rightPort, undefined, {
        numeric: true,
        sensitivity: 'base',
    });
};

const SortableColumnNumberComparator = <T, K>(
    a: SortableColumn<K, number>,
    b: SortableColumn<K, number>,
    dataSorting: WfoDataSorting<T>,
) => {
    const aValue = a.sortableValue;
    const bValue = b.sortableValue;
    if (aValue === bValue) {
        return 0;
    }
    if (aValue > bValue) {
        return dataSorting.sortOrder === SortOrder.ASC ? 1 : -1;
    }
    return dataSorting.sortOrder === SortOrder.ASC ? -1 : 1;
};

export const sortData = <T>(data: T[], dataSorting: WfoDataSorting<T>) => {
    return [...data].sort((a: T, b: T) => defaultComparator(a, b, dataSorting));
};

export const sortIpPrefixSubscriptionListItems = (
    data: IpPrefixSubscriptionListItem[],
    dataSorting: WfoDataSorting<IpPrefixSubscriptionListItem>,
) => {
    return [...data].sort(
        (a: IpPrefixSubscriptionListItem, b: IpPrefixSubscriptionListItem) => {
            switch (dataSorting.field) {
                case LIR_PREFIX_FIELD_PREFIX:
                    return SortableColumnNumberComparator(
                        a.prefix,
                        b.prefix,
                        dataSorting,
                    );
                case LIR_PREFIX_FIELD_PARENT:
                    return SortableColumnNumberComparator(
                        a.parent,
                        b.parent,
                        dataSorting,
                    );
                default:
                    return defaultComparator(a, b, dataSorting);
            }
        },
    );
};

export const sortImpactTableColumns = (
    data: ImpactTableColumns[],
    dataSorting: WfoDataSorting<ImpactTableColumns>,
) => {
    return data.toSorted((left, right) => {
        switch (dataSorting.field) {
            case SUBSCRIPTION_IMPACT_FIELD_NOC_MANUAL_OVERRIDE:
                return SortableColumnNumberComparator(
                    left.impactOverride,
                    right.impactOverride,
                    dataSorting,
                );
            case SUBSCRIPTION_IMPACT_FIELD_IMS_CALCULATED_IMPACT:
                return SortableColumnNumberComparator(
                    left.imsCalculatedImpact,
                    right.imsCalculatedImpact,
                    dataSorting,
                );
            default:
                return defaultComparator(left, right, dataSorting);
        }
    });
};

type PortTableColumns = NmsCustomerPortTableColumns | NmsPortTableColumns;

export const SUBSCRIPTION_ID_FIELD: keyof PortTableColumns = 'subscriptionId';

export const sortPortListItems = <T extends PortTableColumns>(
    data: T[],
    dataSorting: WfoDataSorting<T>,
): T[] => {
    return [...data].sort((a, b) => {
        switch (dataSorting.field) {
            case PORT_FIELD:
                return portComparator(a.port, b.port, dataSorting.sortOrder);
            case SUBSCRIPTION_ID_FIELD:
                return (
                    defaultComparator(a, b, dataSorting) ||
                    portComparator(a.port, b.port)
                );
            default:
                return defaultComparator(a, b, dataSorting);
        }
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
