import React, { useEffect, useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiButton, EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    SortOrder,
    StoredTableConfig,
    WfoContentHeader,
    WfoFilterTabs,
    WfoPlusCircleFill,
    WfoTitleWithWebsocketBadge,
    useDataDisplayParams,
    useStoredTableConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketsList } from '@/components';
import {
    SERVICE_TICKET_FIELD_LAST_UPDATE,
    serviceTicketListPageUtils,
} from '@/components';
import { SurfNonClosedTicketsCallOut } from '@/components';
import {
    ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY,
    CIM_CREATE_SERVICE_TICKET_ENDPOINT,
    COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY,
    DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';
import { useGetSurfConfig } from '@/contexts';
import {
    ServiceTicketListColumns,
    ServiceTicketType,
    WfoServiceTicketListTab,
} from '@/types';

import { defaultServiceTicketsListTabs } from './tabConfig';

export const SurfServiceTicketListPage = () => {
    const router = useRouter();
    const t = useTranslations('cim.serviceTickets');
    const { cimWebsocketEndpoint } = useGetSurfConfig();

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(StringParam, WfoServiceTicketListTab.ACTIVE),
    );

    const [tableDefaults, setTableDefaults] =
        useState<StoredTableConfig<ServiceTicketListColumns>>();

    const selectedServiceTicketListTab = serviceTicketListPageUtils(activeTab);

    const localStorageKey =
        selectedServiceTicketListTab === WfoServiceTicketListTab.ACTIVE
            ? ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY
            : COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY;

    const getStoredTableConfig =
        useStoredTableConfig<ServiceTicketListColumns>(localStorageKey);

    useEffect(() => {
        const storedConfig = getStoredTableConfig();

        if (storedConfig) {
            setTableDefaults(storedConfig);
        }
    }, [getStoredTableConfig]);

    const { dataDisplayParams, setDataDisplayParam } =
        useDataDisplayParams<ServiceTicketListColumns>({
            pageSize:
                tableDefaults?.selectedPageSize ||
                DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE,
            sortBy: {
                field: SERVICE_TICKET_FIELD_LAST_UPDATE,
                order: SortOrder.DESC,
            },
        });

    const navigateToNewServiceTicketPage = (
        cimTicketType: ServiceTicketType,
    ) => {
        router.push(
            `${PATH_SERVICE_TICKETS}${CIM_CREATE_SERVICE_TICKET_ENDPOINT}?cimTicketType=${cimTicketType}`,
        );
    };

    const handleChangeServiceTicketListTab = (
        updatedServiceTicketListTab: WfoServiceTicketListTab,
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

    const NewServiceTicketButtons = () => {
        return (
            <EuiFlexGroup gutterSize="s">
                <EuiButton
                    fill
                    iconType={() => (
                        <WfoPlusCircleFill color={'currentColor'} />
                    )}
                    onClick={() =>
                        navigateToNewServiceTicketPage(
                            ServiceTicketType.PLANNED_WORK,
                        )
                    }
                >
                    {t('newPlannedWorkTicket')}
                </EuiButton>
                <EuiButton
                    fill
                    color="warning"
                    iconType={() => (
                        <WfoPlusCircleFill color={'currentColor'} />
                    )}
                    onClick={() =>
                        navigateToNewServiceTicketPage(
                            ServiceTicketType.INCIDENT,
                        )
                    }
                >
                    {t('newIncidentTicket')}
                </EuiButton>
                <EuiButton
                    fill
                    color="danger"
                    iconType={() => (
                        <WfoPlusCircleFill color={'currentColor'} />
                    )}
                    onClick={() =>
                        navigateToNewServiceTicketPage(
                            ServiceTicketType.MAJOR_DISRUPTION,
                        )
                    }
                >
                    {t('newMajorDisruptionTicket')}
                </EuiButton>
            </EuiFlexGroup>
        );
    };

    const title = (
        <WfoTitleWithWebsocketBadge
            title={t('serviceTicketPageTitle')}
            wsUrl={cimWebsocketEndpoint}
        />
    );

    return (
        <>
            <WfoContentHeader title={title}>
                <NewServiceTicketButtons />
            </WfoContentHeader>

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
