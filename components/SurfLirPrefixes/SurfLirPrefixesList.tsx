import React, { useCallback, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import {
    EuiContextMenuPanelDescriptor,
    EuiFieldSearch,
    EuiLink,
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
    WfoPlusCircleFill,
    WfoRowContextMenu,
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
    alwaysOnFilters?: FilterQuery<IpPrefixSubscription>[];
    defaultHiddenColumns:
        TableColumnKeys<IpPrefixSubscriptionListItem> | undefined;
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
    const router = useRouter();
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

    const [searchQuery, setSearchQuery] = useState('');

    const lirPrefixColorMappings: ColorMappings<IpamState> = useMemo(() => {
        return {
            [theme.colors.success]: [IpamState.FREE],
            [theme.colors.warning]: [IpamState.RESERVED],
            [theme.colors.primary]: [IpamState.ALLOCATED],
            [theme.colors.lightShade]: [
                IpamState.EXPIRED,
                IpamState.PLANNED,
                IpamState.SUSPEND,
            ],
        };
    }, [
        theme.colors.lightShade,
        theme.colors.primary,
        theme.colors.success,
        theme.colors.warning,
    ]);

    const renderLirPrefixActions = useCallback(
        (ipPrefixSubscriptionListItem: IpPrefixSubscriptionListItem) => {
            const { prefix, prefixLen, subscriptionId } =
                ipPrefixSubscriptionListItem;

            if (subscriptionId || workflowOptionsLoading) {
                return null;
            }

            const network = prefix.label.split('/')[0];
            const createLirPrefixPanels: EuiContextMenuPanelDescriptor[] = [
                {
                    id: 0,
                    items: [
                        {
                            name: t('createLirPrefix'),
                            icon: <WfoPlusCircleFill width={16} height={16} />,
                            onClick: () =>
                                router.push(
                                    `${LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX}${ipPrefixProductId}&prefix=${network}&prefixlen=${prefixLen}`,
                                ),
                        },
                    ],
                },
            ];

            return <WfoRowContextMenu items={createLirPrefixPanels} />;
        },
        [ipPrefixProductId, router, t, workflowOptionsLoading],
    );

    const customerMap = useMemo(() => {
        if (!customers) return new Map();
        return new Map(customers.map((c) => [c.customerId, c]));
    }, [customers]);

    const CustomerIdToName = React.memo(
        ({ customerId }: { customerId: string }) => {
            const customer = customerMap.get(customerId);

            if (!customer) {
                return (
                    <EuiText size="s" color={theme.colors.darkShade}>
                        <p>N/A</p>
                    </EuiText>
                );
            }

            return (
                <EuiText size="s">
                    <p>{customer.fullname}</p>
                </EuiText>
            );
        },
    );

    const columns: WfoTableColumnConfig<IpPrefixSubscriptionListItem> = useMemo(
        () => ({
            statusColor: {
                columnType: ColumnType.CONTROL,
                disableDefaultCellStyle: true,
                width: '4px',
                renderControl: (row) => (
                    <WfoStatusColorField
                        color={getColorForState(
                            lirPrefixColorMappings,
                            row.state,
                        )}
                    />
                ),
            },
            actions: {
                columnType: ColumnType.CONTROL,
                width: '36px',
                renderControl: renderLirPrefixActions,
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
                renderData: (value) => (
                    <SurfLirPrefixStateBadge state={value} />
                ),
            },
            subscriptionId: {
                columnType: ColumnType.DATA,
                label: t('subscriptionId'),
                width: '100px',
                isSortable: true,
                renderData: (subscriptionId) =>
                    subscriptionId ? (
                        <EuiLink
                            href={`${PATH_SUBSCRIPTIONS}/${subscriptionId}`}
                        >
                            <WfoFirstPartUUID UUID={subscriptionId} />
                        </EuiLink>
                    ) : (
                        // A span, not plain text: plain text gets a tooltip that only repeats the "-"
                        <span>-</span>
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
        }),
        [t, lirPrefixColorMappings, CustomerIdToName, renderLirPrefixActions],
    );

    const mappedData = useMemo(
        () =>
            mapApiLirPrefixResultToLirPrefixListItems(
                filteredPrefixSubscriptions,
            ),
        [filteredPrefixSubscriptions],
    );

    const sortedData = useMemo(
        () => sortIpPrefixSubscriptionListItems(mappedData, dataSorting),
        [mappedData, dataSorting],
    );

    const filteredData = useMemo(() => {
        if (!searchQuery) return sortedData;

        const query = searchQuery.toLowerCase();

        return sortedData.filter((prefix) => {
            const customer = prefix.customerId
                ? customerMap.get(prefix.customerId)
                : undefined;

            return (
                prefix.prefix.label.toLowerCase().includes(query) ||
                customer?.fullname.toLowerCase().includes(query) ||
                prefix.description?.toLowerCase().includes(query) ||
                ipamStates[prefix.state]?.toLowerCase().includes(query) ||
                prefix.subscriptionId.toLowerCase().includes(query) ||
                familyFullName[prefix.family]?.toLowerCase() === query ||
                prefix.parent.label.toLowerCase().includes(query)
            );
        });
    }, [sortedData, searchQuery, customerMap]);

    const { pageOfItems, totalItemCount } = useMemo(
        () => paginateData(filteredData, pageIndex, pageSize),
        [filteredData, pageIndex, pageSize],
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
                isVirtualized={true}
                height={700}
            />
        </>
    );
};
