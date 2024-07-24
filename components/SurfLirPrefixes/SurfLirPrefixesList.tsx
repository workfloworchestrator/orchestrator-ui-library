import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    Criteria,
    EuiFieldSearch,
    EuiLink,
    EuiLoadingSpinner,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    DataDisplayParams,
    FilterQuery,
    PAGE_SIZES_INCLUDING_SHOW_ALL,
    PATH_SUBSCRIPTIONS,
    SortOrder,
    TableColumnKeys,
    WfoBasicTable,
    WfoDataSorting,
    WfoDateTime,
    WfoFirstPartUUID,
    WfoTableColumns,
    getWfoBasicTableStyles,
    ipamStates,
    parseDate,
    useGetCustomersWithSubscriptionCountQuery,
    useGetWorkflowOptionsQuery,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfLirPrefixStateBadge } from '@/components/SurfBadges/SurfLirPrefixStateBadge';
import { mapApiLirPrefixResultToLirPrefixListItems } from '@/components/SurfLirPrefixes/lirPrefixesObjectMappers';
import { familyFullName } from '@/components/SurfLirPrefixes/utils';
import {
    IP_PREFIX_PRODUCT_TYPE,
    LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
    LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX,
} from '@/constants-surf';
import {
    IpPrefixSubscription,
    IpPrefixSubscriptionListItem,
    IpamState,
} from '@/types';
import { ColorMappings, getColorForState } from '@/utils';
import {
    getSortDirectionFromEuiTableSort,
    paginateData,
    sortIpPrefixSubscriptionListItems,
} from '@/utils/listPageUtils';

export const LIR_PREFIX_FIELD_CUSTOMER_ID: keyof IpPrefixSubscriptionListItem =
    'customerId';
export const LIR_PREFIX_FIELD_SUBSCRIPTION_ID: keyof IpPrefixSubscriptionListItem =
    'subscriptionId';
export const LIR_PREFIX_FIELD_DESCRIPTION: keyof IpPrefixSubscriptionListItem =
    'description';
export const LIR_PREFIX_FIELD_FAMILY: keyof IpPrefixSubscriptionListItem =
    'family';
export const LIR_PREFIX_FIELD_PREFIXLEN: keyof IpPrefixSubscriptionListItem =
    'prefixLen';
export const LIR_PREFIX_FIELD_PREFIX: keyof IpPrefixSubscriptionListItem =
    'prefix';
export const LIR_PREFIX_FIELD_PARENT: keyof IpPrefixSubscriptionListItem =
    'parent';
export const LIR_PREFIX_FIELD_STATE: keyof IpPrefixSubscriptionListItem =
    'state';
export const LIR_PREFIX_FIELD_START_DATE: keyof IpPrefixSubscriptionListItem =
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
    const { theme } = useOrchestratorTheme();
    const { getStatusColumnStyle } = useWithOrchestratorTheme(
        getWfoBasicTableStyles,
    );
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

    const [searchQuery, setSearchQuery] = useState<string>('');

    const lirPrefixColorMappings: ColorMappings<IpamState> = {
        [theme.colors.success]: [IpamState.FREE],
        [theme.colors.warning]: [IpamState.PLANNED],
        [theme.colors.primary]: [IpamState.ALLOCATED],
        [theme.colors.lightShade]: [
            IpamState.EXPIRED,
            IpamState.RESERVED,
            IpamState.SUSPEND,
        ],
    };

    const getCustomerFromId = (customerId: string) => {
        const customer = customers?.find(
            (customer) => customer.customerId === customerId,
        );
        return customer;
    };

    const CustomerIdToName = ({ customerId }: { customerId: string }) => {
        if (!customers) {
            return <EuiLoadingSpinner />;
        }

        const customer = getCustomerFromId(customerId);

        return customer ? (
            <EuiText size="s">
                <p>{customer.fullname}</p>
            </EuiText>
        ) : (
            <EuiText size="s" color={theme.colors.darkShade}>
                <p>N/A</p>
            </EuiText>
        );
    };

    const CreateOrViewLirPrefixLink = ({
        subscriptionId,
    }: {
        subscriptionId: string;
    }) => {
        if (!workflowOptionsLoading && subscriptionId) {
            return (
                <EuiLink href={`${PATH_SUBSCRIPTIONS}/${subscriptionId}`}>
                    <WfoFirstPartUUID UUID={subscriptionId} />
                </EuiLink>
            );
        }
        return !workflowOptionsLoading && !subscriptionId ? (
            <EuiLink
                href={LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX + ipPrefixProductId}
                target="_blank"
            >
                <b>{t('createLirPrefix')}</b>
            </EuiLink>
        ) : (
            <EuiLoadingSpinner />
        );
    };

    const columns: WfoTableColumns<IpPrefixSubscriptionListItem> = {
        colorColumn: {
            field: 'colorColumn',
            name: 'colorColumn',
            width: '0',
        },
        prefix: {
            field: LIR_PREFIX_FIELD_PREFIX,
            name: t('prefix'),
            width: '140',
            filterable: false,
            render: (value) => value.label,
        },
        prefixLen: {
            field: LIR_PREFIX_FIELD_PREFIXLEN,
            name: t('prefixLen'),
            width: '50',
            filterable: false,
            render: (value) => '/' + value,
        },
        customerId: {
            field: LIR_PREFIX_FIELD_CUSTOMER_ID,
            name: t('customer'),
            width: '175',
            sortable: false,
            filterable: false,
            render: (value) => <CustomerIdToName customerId={value} />,
        },
        description: {
            field: LIR_PREFIX_FIELD_DESCRIPTION,
            name: t('description'),
            width: '200',
            filterable: false,
            render: (value) => (value ? value : t('freeIpPrefix')),
        },
        state: {
            field: LIR_PREFIX_FIELD_STATE,
            name: t('state'),
            width: '90',
            filterable: false,
            render: (value) => <SurfLirPrefixStateBadge state={value} />,
        },
        subscriptionId: {
            field: LIR_PREFIX_FIELD_SUBSCRIPTION_ID,
            name: t('subscriptionId'),
            width: '90',
            filterable: false,
            render: (value) => (
                <CreateOrViewLirPrefixLink subscriptionId={value} />
            ),
        },
        family: {
            field: LIR_PREFIX_FIELD_FAMILY,
            name: t('family'),
            width: '50',
            filterable: false,
            render: (value) => familyFullName[value] || value,
        },
        parent: {
            field: LIR_PREFIX_FIELD_PARENT,
            name: t('parent'),
            width: '140',
            filterable: false,
            render: (value) => value.label,
        },
        startDate: {
            field: LIR_PREFIX_FIELD_START_DATE,
            name: t('startDate'),
            width: '100',
            filterable: false,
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

    const sortedData = sortIpPrefixSubscriptionListItems(
        mappedData,
        dataSorting,
    );

    const filteredData =
        searchQuery && sortedData
            ? sortedData.filter((prefix) => {
                  const queryToLower = searchQuery.toLocaleLowerCase();
                  const customer = prefix.customerId
                      ? getCustomerFromId(prefix.customerId)
                      : undefined;

                  return (
                      prefix.prefix.label.includes(queryToLower) ||
                      customer?.fullname.toLowerCase().includes(queryToLower) ||
                      (prefix.description !== null &&
                          prefix.description
                              .toLowerCase()
                              .includes(queryToLower)) ||
                      ipamStates[prefix.state]
                          ?.toLowerCase()
                          .includes(queryToLower) ||
                      ipamStates[prefix.state]
                          ?.toLowerCase()
                          .includes('free') ||
                      queryToLower ===
                          familyFullName[prefix.family].toLowerCase()
                  );
              })
            : sortedData;

    const { pageOfItems, totalItemCount } =
        paginateData<IpPrefixSubscriptionListItem>(
            filteredData,
            pageIndex,
            pageSize,
        );
    const pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: PAGE_SIZES_INCLUDING_SHOW_ALL,
    };

    return (
        <>
            <EuiFieldSearch
                placeholder={t('search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                isClearable={true}
                fullWidth
                isLoading={false}
            />
            <EuiSpacer size="m" />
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
                getStatusColorForRow={(row) =>
                    getColorForState(lirPrefixColorMappings, row.state)
                }
                customTableStyle={getStatusColumnStyle(1)}
            />
        </>
    );
};
