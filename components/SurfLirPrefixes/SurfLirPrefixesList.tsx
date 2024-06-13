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
    WfoBasicTable,
    WfoDataSorting,
    WfoDateTime,
    WfoFirstPartUUID,
    WfoTableColumns,
    ipamStates,
    parseDate,
    useGetCustomersWithSubscriptionCountQuery,
    useGetWorkflowOptionsQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapApiLirPrefixResultToLirPrefixListItems } from '@/components/SurfLirPrefixes/lirPrefixesObjectMappers';
import { familyFullName } from '@/components/SurfLirPrefixes/utils';
import {
    IP_PREFIX_PRODUCT_TYPE,
    LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
    LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX,
} from '@/constants-surf';
import { IpPrefixSubscription, IpPrefixSubscriptionListItem } from '@/types';
import {
    getSortDirectionFromEuiTableSort,
    paginateData,
    sortData,
} from '@/utils/listPageUtils';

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
    filteredPrefixSubscriptions: IpPrefixSubscription[];
    lirPrefixesLoading: boolean;
    alwaysOnFilters?: FilterQuery<IpPrefixSubscriptionListItem>[];
    defaultHiddenColumns:
        | TableColumnKeys<IpPrefixSubscriptionListItem>
        | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<IpPrefixSubscriptionListItem>;
    setDataDisplayParam: <
        DisplayParamKey extends
            keyof DataDisplayParams<IpPrefixSubscriptionListItem>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<IpPrefixSubscriptionListItem>[DisplayParamKey],
    ) => void;
    overrideDefaultTableColumns?: (
        defaultTableColumns: WfoTableColumns<IpPrefixSubscriptionListItem>,
    ) => WfoTableColumns<IpPrefixSubscriptionListItem>;
}

export const SurfLirPrefixesList = ({
    filteredPrefixSubscriptions,
    dataDisplayParams,
    lirPrefixesLoading,
}: SurfLirPrefixesListProps) => {
    const t = useTranslations('lirPrefixes');
    const { data: customers } = useGetCustomersWithSubscriptionCountQuery();
    const { data: workflowOptions, isFetching: workflowOptionsLoading } =
        useGetWorkflowOptionsQuery();
    const ipPrefixProductId = workflowOptions?.startOptions.find(
        (workflowOption) =>
            workflowOption.productType === IP_PREFIX_PRODUCT_TYPE,
    )?.productId;
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<IpPrefixSubscriptionListItem>
    >({
        field: 'description',
        sortOrder: SortOrder.DESC,
    });

    const getCustomerFullNameFromId = (customerId: string): string => {
        const customer = customers?.find(
            (customer) => customer.customerId === customerId,
        );
        return customer?.fullname ?? 'N/A';
    };

    const columns: WfoTableColumns<IpPrefixSubscriptionListItem> = {
        customerId: {
            field: LIR_PREFIX_FIELD_CUSTOMER_ID,
            name: t('customer'),
            width: '175',
            sortable: false,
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
                return value ? (
                    <Link href={`${PATH_SUBSCRIPTIONS}/${value}`}>
                        <WfoFirstPartUUID UUID={value} />
                    </Link>
                ) : workflowOptionsLoading ? (
                    <EuiLoadingSpinner />
                ) : (
                    <Link
                        href={
                            LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX +
                            ipPrefixProductId
                        }
                        target="_blank"
                    >
                        <p>{t('createLirPrefix')}</p>
                    </Link>
                );
            },
        },
        description: {
            field: LIR_PREFIX_FIELD_DESCRIPTION,
            name: t('description'),
            width: '175',
            render: (value) => (value ? value : t('freeIpPrefix')),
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
    }: Criteria<IpPrefixSubscriptionListItem>) => {
        if (page) {
            const { index: pageIndex, size: pageSize } = page;
            setPageIndex(pageIndex);
            setPageSize(pageSize);
        }
        if (sort) {
            const { field: sortField, direction: sortDirection } = sort;
            const sortOrder = getSortDirectionFromEuiTableSort(sortDirection);
            setDataSorting({
                field: sortField,
                sortOrder: sortOrder,
            });
        }
    };

    const mappedData = mapApiLirPrefixResultToLirPrefixListItems(
        filteredPrefixSubscriptions,
    );
    const sortedData = sortData<IpPrefixSubscriptionListItem>(
        mappedData,
        dataSorting,
    );
    const { pageOfItems, totalItemCount } =
        paginateData<IpPrefixSubscriptionListItem>(
            sortedData,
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
        <WfoBasicTable<IpPrefixSubscriptionListItem> //TODO: Switch to WfoTableWithFilter when GraphQL is implemented
            data={pageOfItems}
            columns={columns}
            pagination={pagination}
            dataSorting={dataSorting}
            isLoading={lirPrefixesLoading}
            onCriteriaChange={onCriteriaChange}
            onUpdateDataSorting={(currentSort) => {
                setDataSorting(currentSort);
            }}
        />
    );
};
