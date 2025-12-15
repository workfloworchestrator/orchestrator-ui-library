import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFieldSearch,
    EuiLink,
    EuiLoadingSpinner,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    ColumnType,
    DataDisplayParams,
    FilterQuery,
    PAGE_SIZES_INCLUDING_SHOW_ALL,
    PATH_SUBSCRIPTIONS,
    Pagination,
    ProductLifecycleStatus,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoDateTime,
    WfoFirstPartUUID,
    WfoStatusColorField,
    WfoTable,
    WfoTableColumnConfig,
    parseDate,
    useGetCustomersWithSubscriptionCountQuery,
    useGetWorkflowOptionsQuery,
    useOrchestratorTheme,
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
    ipamStates,
} from '@/types';
import { ColorMappings, getColorForState } from '@/utils';
import {
    paginateData,
    sortIpPrefixSubscriptionListItems,
} from '@/utils/listPageUtils';

export const LIR_PREFIX_FIELD_PREFIX: keyof IpPrefixSubscriptionListItem =
    'prefix';
export const LIR_PREFIX_FIELD_PARENT: keyof IpPrefixSubscriptionListItem =
    'parent';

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
}

export const SurfLirPrefixesList = ({
    filteredPrefixSubscriptions,
    dataDisplayParams,
    lirPrefixesLoading,
}: SurfLirPrefixesListProps) => {
    const t = useTranslations('lirPrefixes');
    const { theme } = useOrchestratorTheme();
    const { data: customers } = useGetCustomersWithSubscriptionCountQuery();
    const { data: workflowOptions, isFetching: workflowOptionsLoading } =
        useGetWorkflowOptionsQuery(ProductLifecycleStatus.ACTIVE);
    const ipPrefixProductId = workflowOptions?.startOptions.find(
        (workflowOption) =>
            workflowOption.productTag === IP_PREFIX_PRODUCT_TYPE,
    )?.productId;
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<IpPrefixSubscriptionListItem>
    >({
        field: 'prefix',
        sortOrder: SortOrder.ASC,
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
        ipPrefixSubscription,
    }: {
        subscriptionId: string;
        ipPrefixSubscription: IpPrefixSubscriptionListItem;
    }) => {
        const { prefix, prefixLen } = ipPrefixSubscription;
        const network = prefix.label.split('/')[0];

        if (!workflowOptionsLoading && subscriptionId) {
            return (
                <EuiLink href={`${PATH_SUBSCRIPTIONS}/${subscriptionId}`}>
                    <WfoFirstPartUUID UUID={subscriptionId} />
                </EuiLink>
            );
        }
        return !workflowOptionsLoading && !subscriptionId ? (
            <EuiLink
                href={`${LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX}${ipPrefixProductId}&prefix=${network}&prefixlen=${prefixLen}`}
                target="_blank"
            >
                <b>{t('createLirPrefix')}</b>
            </EuiLink>
        ) : (
            <EuiLoadingSpinner />
        );
    };

    const columns: WfoTableColumnConfig<IpPrefixSubscriptionListItem> = {
        statusColor: {
            columnType: ColumnType.CONTROL,
            disableDefaultCellStyle: true,
            width: '4px',
            renderControl: (row) => {
                return (
                    <WfoStatusColorField
                        color={getColorForState(
                            lirPrefixColorMappings,
                            row.state,
                        )}
                    />
                );
            },
        },
        prefix: {
            columnType: ColumnType.DATA,
            label: t('prefix'),
            width: '150px',
            isSortable: true,
            renderData: (value) => value.label,
        },
        prefixLen: {
            columnType: ColumnType.DATA,
            label: t('prefixLen'),
            width: '50px',
            isSortable: true,
            renderData: (value) => '/' + value,
        },
        customerId: {
            columnType: ColumnType.DATA,
            label: t('customer'),
            width: '325px',
            renderData: (value) => <CustomerIdToName customerId={value} />,
        },
        description: {
            columnType: ColumnType.DATA,
            label: t('description'),
            width: '300px',
            isSortable: true,
            renderData: (value) => (value ? value : t('freeIpPrefix')),
        },
        state: {
            columnType: ColumnType.DATA,
            label: t('state'),
            width: '125px',
            isSortable: true,
            renderData: (value) => <SurfLirPrefixStateBadge state={value} />,
        },
        subscriptionId: {
            columnType: ColumnType.DATA,
            label: t('subscriptionId'),
            width: '100px',
            isSortable: true,
            renderData: (value, object) => (
                <CreateOrViewLirPrefixLink
                    subscriptionId={value}
                    ipPrefixSubscription={object}
                />
            ),
        },
        family: {
            columnType: ColumnType.DATA,
            label: t('family'),
            width: '60px',
            isSortable: true,
            renderData: (value) => familyFullName[value] || value,
        },
        parent: {
            columnType: ColumnType.DATA,
            label: t('parent'),
            width: '150px',
            isSortable: true,
            renderData: (value) => value.label,
        },
        startDate: {
            columnType: ColumnType.DATA,
            label: t('startDate'),
            width: '100px',
            isSortable: true,
            renderData: (value) => (
                <WfoDateTime
                    dateOrIsoString={parseDate(
                        value * LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER,
                    )}
                />
            ),
        },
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
    const pagination: Pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: PAGE_SIZES_INCLUDING_SHOW_ALL,
        onChangePage: (pageIndex) => setPageIndex(pageIndex),
        onChangeItemsPerPage: (pageSize) => setPageSize(pageSize),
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
            <WfoTable<IpPrefixSubscriptionListItem> //TODO: Switch to WfoTableWithFilter when GraphQL is implemented
                data={pageOfItems}
                columnConfig={columns}
                pagination={pagination}
                dataSorting={[dataSorting]}
                isLoading={lirPrefixesLoading}
                onUpdateDataSorting={(currentSort) => {
                    setDataSorting(currentSort);
                }}
            />
        </>
    );
};
