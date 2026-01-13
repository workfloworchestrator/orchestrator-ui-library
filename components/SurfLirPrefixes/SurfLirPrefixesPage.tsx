import React, { useEffect, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiHorizontalRule,
    EuiSpacer,
} from '@elastic/eui';
import {
    SortOrder,
    StoredTableConfig,
    WfoContentHeader,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfLirPrefixFilter } from '@/components/SurfLirPrefixes/SurfLirPrefixFilter';
import { SurfLirPrefixesList } from '@/components/SurfLirPrefixes/SurfLirPrefixesList';
import {
    filterIpPrefixSubscriptionsByStateOrRootPrefix,
    getPrefixStatesFromIpamStates,
    getRootPrefixesFilters,
} from '@/components/SurfLirPrefixes/utils';
import {
    DEFAULT_LIR_PREFIXES_LIST_PAGE_SIZE,
    LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY,
} from '@/constants-surf';
import {
    useGetAllFreeSubnetsQuery,
    useGetIpamFiltersQuery,
    usePrefixSubscriptionsQuery,
} from '@/rtk/endpoints/lirPrefixes';
import { IpPrefixSubscriptionListItem, LirPrefixFilter } from '@/types';

const prefixStates = getPrefixStatesFromIpamStates();

export const SurfLirPrefixesPage = () => {
    const t = useTranslations('lirPrefixes');
    const { data: ipamFilters, isFetching: ipamFiltersLoading } =
        useGetIpamFiltersQuery();
    const [prefixStatesFilters, setPrefixStatesFilters] = useState([
        prefixStates[1],
        prefixStates[0],
    ]);
    const [rootPrefixesFilters, setRootPrefixesFilters] = useState<
        LirPrefixFilter[]
    >([]);

    const { data: freePrefixes, isFetching: freePrefixesFetching } =
        useGetAllFreeSubnetsQuery(
            {
                networkAddressesWithPrefixLen:
                    ipamFilters?.map((ipamFilter) => ipamFilter.prefix) ?? [],
            },
            { skip: ipamFiltersLoading },
        );

    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<IpPrefixSubscriptionListItem>>();

    const getStoredTableConfig =
        useStoredTableConfig<IpPrefixSubscriptionListItem>(
            LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY,
        );

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<IpPrefixSubscriptionListItem>({
            // TODO: Improvement: A default pageSize value is set to avoid a graphql error when the query is executed
            // the fist time before the useEffect has populated the tableDefaults. Better is to create a way for
            // the query to wait for the values to be available
            // https://github.com/workfloworchestrator/orchestrator-ui/issues/261
            pageSize:
                tableDefaults?.selectedPageSize ||
                DEFAULT_LIR_PREFIXES_LIST_PAGE_SIZE,
            sortBy: {
                field: 'prefix',
                order: SortOrder.ASC,
            },
        });

    const { data: prefixSubscriptions, isFetching: lirPrefixesLoading } =
        usePrefixSubscriptionsQuery();

    const allPrefixes = useMemo(
        () => [...(prefixSubscriptions ?? []), ...(freePrefixes ?? [])],
        [prefixSubscriptions, freePrefixes],
    );

    const filteredPrefixSubscriptions = useMemo(
        () =>
            filterIpPrefixSubscriptionsByStateOrRootPrefix(
                rootPrefixesFilters,
                prefixStatesFilters,
                allPrefixes,
            ),
        [rootPrefixesFilters, prefixStatesFilters, allPrefixes],
    );

    return (
        <>
            <WfoContentHeader
                title={t('lirPrefixesPageTitle')}
                subtitle={<EuiHorizontalRule margin="s" />}
            />
            <EuiFlexGroup alignItems="baseline">
                <EuiFlexItem grow={true}>
                    <SurfLirPrefixFilter
                        filters={getRootPrefixesFilters(ipamFilters)}
                        filterBy={(filters) => setRootPrefixesFilters(filters)}
                        label={t('selectRootPrefixes')}
                        isLoading={ipamFiltersLoading}
                        selectAllDefault={true}
                    />
                </EuiFlexItem>
                <EuiFlexItem>
                    <SurfLirPrefixFilter
                        filters={prefixStates}
                        filterBy={(filters) => setPrefixStatesFilters(filters)}
                        label={t('selectPrefixState')}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer />
            <SurfLirPrefixesList
                filteredPrefixSubscriptions={filteredPrefixSubscriptions}
                lirPrefixesLoading={lirPrefixesLoading || freePrefixesFetching}
                localStorageKey={LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY}
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </>
    );
};
