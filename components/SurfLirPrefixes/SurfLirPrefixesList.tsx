import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { Criteria } from '@elastic/eui';
import { EuiLoadingSpinner } from '@elastic/eui';
import {
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoDateTime,
    WfoFirstPartUUID,
    WfoTableColumns,
    WfoTableWithFilter,
    getSortDirectionFromString,
    ipamStates,
    parseDate,
    useGetCustomersWithSubscriptionCountQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapApiLirPrefixResultToLirPrefixListItems } from '@/components/SurfLirPrefixes/lirPrefixesObjectMappers';
import {
    familyFullName,
    filterIpPrefixSubscriptionsByStateOrRootPrefix,
} from '@/components/SurfLirPrefixes/utils';
import {
    LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY,
    LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
} from '@/constants-surf';
import { usePrefixSubscriptionsQuery } from '@/rtk/endpoints/lirPrefixes';
import {
    IpPrefixSubscription,
    IpPrefixSubscriptionListItem,
    LirPrefixFilter,
} from '@/types';
import { paginateData, sortData } from '@/utils/listPageUtils';

const LIR_PREFIX_FIELD_CUSTOMER_ID: keyof IpPrefixSubscriptionListItem =
    'customerId';
const LIR_PREFIX_FIELD_SUBSCRIPTION_ID: keyof IpPrefixSubscriptionListItem =
    'subscriptionId';
const LIR_PREFIX_FIELD_DESCRIPTION: keyof IpPrefixSubscriptionListItem =
    'description';
const LIR_PREFIX_FIELD_FAMILY: keyof IpPrefixSubscriptionListItem = 'family';
const LIR_PREFIX_FIELD_PREFIXLEN: keyof IpPrefixSubscriptionListItem =
    'prefixLen';
const LIR_PREFIX_FIELD_PREFIX: keyof IpPrefixSubscriptionListItem = 'prefix';
const LIR_PREFIX_FIELD_PARENT: keyof IpPrefixSubscriptionListItem = 'parent';
const LIR_PREFIX_FIELD_STATE: keyof IpPrefixSubscriptionListItem = 'state';
const LIR_PREFIX_FIELD_START_DATE: keyof IpPrefixSubscriptionListItem =
    'startDate';

interface SurfLirPrefixesListProps {
    rootPrefixFilters: LirPrefixFilter[];
    prefixStateFilters: LirPrefixFilter[];
    alwaysOnFilters?: FilterQuery<IpPrefixSubscription>[];
    defaultHiddenColumns: TableColumnKeys<IpPrefixSubscription> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<IpPrefixSubscription>;
    setDataDisplayParam: <
        DisplayParamKey extends keyof DataDisplayParams<IpPrefixSubscription>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<IpPrefixSubscription>[DisplayParamKey],
    ) => void;
    overrideDefaultTableColumns?: (
        defaultTableColumns: WfoTableColumns<IpPrefixSubscription>,
    ) => WfoTableColumns<IpPrefixSubscription>;
}

export const SurfLirPrefixesList = ({
    rootPrefixFilters,
    prefixStateFilters,
    dataDisplayParams,
}: SurfLirPrefixesListProps) => {
    const t = useTranslations('lirPrefixes');
    const { data: prefixSubscriptions, isFetching: lirPrefixesLoading } =
        usePrefixSubscriptionsQuery();
    const { data: customers } = useGetCustomersWithSubscriptionCountQuery();
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<IpPrefixSubscription>
    >({
        field: 'description',
        sortOrder: SortOrder.DESC,
    });

    const filteredPrefixSubscriptions =
        filterIpPrefixSubscriptionsByStateOrRootPrefix(
            rootPrefixFilters,
            prefixStateFilters,
            prefixSubscriptions,
        );

    const getCustomerFullNameFromId = (customerId: string): string => {
        const customer = customers?.find(
            (customer) => customer.customerId === customerId,
        );
        return customer?.fullname ?? '';
    };

    const columns: WfoTableColumns<IpPrefixSubscriptionListItem> = {
        customerId: {
            field: LIR_PREFIX_FIELD_CUSTOMER_ID,
            name: t('customer'),
            width: '175',
            render: (value) =>
                !customers ? (
                    <EuiLoadingSpinner />
                ) : (
                    getCustomerFullNameFromId(value)
                ),
        },
        subscriptionId: {
            field: LIR_PREFIX_FIELD_SUBSCRIPTION_ID,
            name: t('subscriptionId'),
            width: '90',
            render: (value) => {
                return (
                    value && (
                        <Link href={`${PATH_SUBSCRIPTIONS}/${value}`}>
                            <WfoFirstPartUUID UUID={value} />
                        </Link>
                    )
                );
            },
        },
        description: {
            field: LIR_PREFIX_FIELD_DESCRIPTION,
            name: t('description'),
            width: '175',
        },
        family: {
            field: LIR_PREFIX_FIELD_FAMILY,
            name: t('family'),
            width: '75',
            render: (value) => familyFullName[value] || value,
        },
        prefixLen: {
            field: LIR_PREFIX_FIELD_PREFIXLEN,
            name: t('prefixLen'),
            width: '75',
            render: (value) => '/' + value,
        },
        prefix: {
            field: LIR_PREFIX_FIELD_PREFIX,
            name: t('prefix'),
            width: '150',
        },
        parent: {
            field: LIR_PREFIX_FIELD_PARENT,
            name: t('parent'),
            width: '150',
        },
        state: {
            field: LIR_PREFIX_FIELD_STATE,
            name: t('state'),
            width: '90',
            render: (value) => ipamStates[value] || value,
        },
        startDate: {
            field: LIR_PREFIX_FIELD_START_DATE,
            name: t('startDate'),
            width: '100',
            render: (value) => (
                <WfoDateTime
                    dateOrIsoString={parseDate(
                        value * LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
                    )}
                />
            ),
        },
    };

    const onCriteriaChange = ({
        page,
        sort,
    }: Criteria<IpPrefixSubscription>) => {
        if (page) {
            const { index: pageIndex, size: pageSize } = page;
            setPageIndex(pageIndex);
            setPageSize(pageSize);
        }
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromString(
                sortDirection,
            ) as SortOrder;
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
    };

    const sortedData = sortData<IpPrefixSubscription>(
        filteredPrefixSubscriptions ? [...filteredPrefixSubscriptions] : [],
        dataSorting,
    );
    const { pageOfItems, totalItemCount } = paginateData<IpPrefixSubscription>(
        sortedData ? sortedData : [],
        pageIndex,
        pageSize,
    );

    const pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
    };

    return (
        <WfoTableWithFilter
            data={
                pageOfItems
                    ? mapApiLirPrefixResultToLirPrefixListItems(pageOfItems)
                    : []
            }
            tableColumns={columns}
            pagination={pagination}
            dataSorting={dataSorting}
            isLoading={lirPrefixesLoading}
            localStorageKey={LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY}
            onCriteriaChange={onCriteriaChange}
            onUpdateDataSort={(currentSort) => {
                setDataSorting(currentSort);
            }}
            onUpdatePage={(page) => {
                setPageIndex(page?.index ?? 0);
                setPageSize(page?.size ?? 0);
            }}
            onUpdateQueryString={() => {}}
            defaultHiddenColumns={[]}
            queryString={''}
        />
    );
};
