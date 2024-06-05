import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiHorizontalRule,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import {
    IpPrefix,
    SortOrder,
    StoredTableConfig,
    ipamStates,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfLirPrefixFilter } from '@/components/SurfLirPrefixes/SurfLirPrefixFilter';
import { SurfLirPrefixesList } from '@/components/SurfLirPrefixes/SurfLirPrefixesList';
import {
    DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
    LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY,
} from '@/constants-surf';
import { useGetIpamFiltersQuery } from '@/rtk/endpoints/lirPrefixes';
import { IpPrefixSubscription, LirPrefixFilter } from '@/types';

const prefixStates = ipamStates
    .filter((s) => s)
    .map((state) => ({
        name: state ?? '',
        selected: state === 'Allocated',
        count: 0,
    }));

const getRootPrefixesFilters = (
    ipamFilters: IpPrefix[] | undefined,
): LirPrefixFilter[] => {
    return (
        ipamFilters?.map((ipPrefix) => ({
            name: ipPrefix.prefix,
            selected: true,
            count: 0,
        })) || [{ name: '', selected: false, count: 0 }]
    );
};

export const SurfLirPrefixesPage = () => {
    const t = useTranslations('lirPrefixes');
    const { data: ipamFilters, isFetching: ipamFiltersLoading } =
        useGetIpamFiltersQuery();

    const [prefixStatesFilters, setPrefixStatesFilters] = useState([
        prefixStates[1],
    ]);
    const [rootPrefixesFilters, setRootPrefixesFilters] = useState<
        LirPrefixFilter[]
    >([]);

    console.log('prefixStatesFilters', prefixStatesFilters);
    console.log('rootPrefixesFilters', rootPrefixesFilters);

    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<IpPrefixSubscription>>();

    const getStoredTableConfig = useStoredTableConfig<IpPrefixSubscription>(
        LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY,
    );

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<IpPrefixSubscription>({
            // TODO: Improvement: A default pageSize value is set to avoid a graphql error when the query is executed
            // the fist time before the useEffect has populated the tableDefaults. Better is to create a way for
            // the query to wait for the values to be available
            // https://github.com/workfloworchestrator/orchestrator-ui/issues/261
            pageSize:
                tableDefaults?.selectedPageSize ||
                DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
            sortBy: {
                field: 'description',
                order: SortOrder.DESC,
            },
        });

    return (
        <>
            <EuiPageHeader pageTitle={t('lirPrefixesPageTitle')} />
            <EuiSpacer size="m" />
            <EuiHorizontalRule />
            <EuiFlexGroup>
                <EuiFlexItem grow={true}>
                    <SurfLirPrefixFilter
                        filters={getRootPrefixesFilters(ipamFilters)}
                        filterBy={(filters) => setRootPrefixesFilters(filters)}
                        label={t('selectRootPrefixes')}
                        isLoading={ipamFiltersLoading}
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
                rootPrefixFilters={rootPrefixesFilters}
                prefixStateFilters={prefixStatesFilters}
                localStorageKey={LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY}
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </>
    );
};
