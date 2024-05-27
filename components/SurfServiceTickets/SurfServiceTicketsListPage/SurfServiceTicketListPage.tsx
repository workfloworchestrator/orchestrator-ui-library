import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    EuiButton,
    EuiFlexGroup,
    EuiFlexItem,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import {
    SortOrder,
    StoredTableConfig,
    WfoFilterTabs,
    WfoPlusCircleFill,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNonClosedTicketsCallOut } from '@/components/SurfServiceTickets/SurfServiceTicketsListPage/SurfNonClosedTicketsCallOut';
import {
    ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY,
    CIM_CREATE_SERVICE_TICKET_ENDPOINT,
    COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY,
    DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';
import { ServiceTicketDefinition, WfoServiceTicketListTabType } from '@/types';

import { SurfServiceTicketsList } from './SurfServiceTicketsList';
import { getServiceTicketListTabTypeFromString } from './getServiceTicketListTabTypeFromString';
import { defaultServiceTicketsListTabs } from './tabConfig';

export const SurfServiceTicketListPage = () => {
    const router = useRouter();
    const t = useTranslations('cim.serviceTickets');

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(StringParam, WfoServiceTicketListTabType.ACTIVE),
    );

    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<ServiceTicketDefinition>>();

    const selectedServiceTicketListTab =
        getServiceTicketListTabTypeFromString(activeTab);

    const localStorageKey =
        selectedServiceTicketListTab === WfoServiceTicketListTabType.ACTIVE
            ? ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY
            : COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY;

    const getStoredTableConfig =
        useStoredTableConfig<ServiceTicketDefinition>(localStorageKey);

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<ServiceTicketDefinition>({
            // TODO: Improvement: A default pageSize value is set to avoid a graphql error when the query is executed
            // the fist time before the useEffect has populated the tableDefaults. Better is to create a way for
            // the query to wait for the values to be available
            // https://github.com/workfloworchestrator/orchestrator-ui/issues/261
            pageSize:
                tableDefaults?.selectedPageSize ||
                DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
            sortBy: {
                field: 'last_update_time',
                order: SortOrder.DESC,
            },
        });

    const navigateToNewServiceTicketPage = () => {
        router.push(
            `${PATH_SERVICE_TICKETS}${CIM_CREATE_SERVICE_TICKET_ENDPOINT}`,
        );
    };

    const handleChangeServiceTicketListTab = (
        updatedServiceTicketListTab: WfoServiceTicketListTabType,
    ) => {
        setActiveTab(updatedServiceTicketListTab);
        setDataDisplayParam('pageIndex', 0);
    };

    const alwaysOnFilters = defaultServiceTicketsListTabs.find(
        ({ id }) => id === selectedServiceTicketListTab,
    )?.alwaysOnFilters;

    if (!selectedServiceTicketListTab) {
        router.replace(PATH_SERVICE_TICKETS);
        return null;
    }

    return (
        <>
            <EuiSpacer />
            <EuiFlexGroup>
                <EuiFlexItem>
                    <EuiPageHeader pageTitle={t('serviceTicketPageTitle')} />
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiButton
                        style={{ paddingInline: '1vw' }}
                        fill
                        iconType={() => (
                            <WfoPlusCircleFill color={'currentColor'} />
                        )}
                        onClick={navigateToNewServiceTicketPage}
                    >
                        {t('newServiceTicket')}
                    </EuiButton>
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer size="m" />
            <WfoFilterTabs
                tabs={defaultServiceTicketsListTabs}
                translationNamespace="cim.serviceTickets.tabs"
                selectedTab={selectedServiceTicketListTab}
                onChangeTab={handleChangeServiceTicketListTab}
            />
            <SurfNonClosedTicketsCallOut filters={alwaysOnFilters} />
            <EuiSpacer size="xl" />
            <SurfServiceTicketsList
                alwaysOnFilters={alwaysOnFilters}
                defaultHiddenColumns={tableDefaults?.hiddenColumns}
                localStorageKey={localStorageKey}
                dataDisplayParams={dataDisplayParams}
                setDataDisplayParam={setDataDisplayParam}
            />
        </>
    );
};
