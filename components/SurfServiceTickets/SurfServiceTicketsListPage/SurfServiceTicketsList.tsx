import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiText } from '@elastic/eui';
import {
    ColumnType,
    DataDisplayParams,
    FilterQuery,
    PAGE_SIZES_INCLUDING_SHOW_ALL,
    Pagination,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoStatusColorField,
    WfoTable,
    WfoTableColumnConfig,
    formatDate,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketStatusBadge } from '@/components/SurfBadges/SurfServiceTicketStatusBadge';
import { SurfTransitionActionBadge } from '@/components/SurfBadges/SurfTransitionActionBadge';
import { SurfDeleteServiceTicketButton } from '@/components/SurfServiceTickets/SurfServiceTicketButtons/SurfDeleteServiceTicketButton';
import { SERVICE_TICKET_POLLING_INTERVAL } from '@/constants-surf';
import { useGetCimTicketsQuery } from '@/rtk';
import { ServiceTicketDefinition, ServiceTicketProcessState } from '@/types';
import { ColorMappings, getColorForState } from '@/utils/getColorForState';
import { paginateData, sortData } from '@/utils/listPageUtils';

const SERVICE_TICKET_FIELD_LAST_UPDATE: keyof ServiceTicketDefinition =
    'last_update_time';

const {
    NEW,
    OPEN,
    OPEN_RELATED,
    OPEN_ACCEPTED,
    UPDATED,
    ABORTED,
    CLOSED,
    CLOSED_WITHOUT_INFORM,
} = ServiceTicketProcessState;

export type WfoServiceTicketsListProps = {
    alwaysOnFilters?: FilterQuery<ServiceTicketDefinition>[];
    defaultHiddenColumns: TableColumnKeys<ServiceTicketDefinition> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<ServiceTicketDefinition>;
    setDataDisplayParam: <
        DisplayParamKey extends
            keyof DataDisplayParams<ServiceTicketDefinition>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<ServiceTicketDefinition>[DisplayParamKey],
    ) => void;
};

export const SurfServiceTicketsList = ({
    alwaysOnFilters,
    dataDisplayParams,
}: WfoServiceTicketsListProps) => {
    const { theme } = useOrchestratorTheme();
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(dataDisplayParams.pageSize);
    const [dataSorting, setDataSorting] = useState<
        WfoDataSorting<ServiceTicketDefinition>
    >({
        field: SERVICE_TICKET_FIELD_LAST_UPDATE,
        sortOrder: SortOrder.DESC,
    });

    const t = useTranslations('cim.serviceTickets');
    // const { getStatusColumnStyle } = useWithOrchestratorTheme(
    //     getWfoBasicTableStyles,
    // );

    const { data, isLoading } = useGetCimTicketsQuery(
        {
            filters: alwaysOnFilters,
        },
        { pollingInterval: SERVICE_TICKET_POLLING_INTERVAL },
    );

    const serviceTicketColorMappings: ColorMappings<ServiceTicketProcessState> =
        {
            [theme.colors.success]: [OPEN],
            [theme.colors.warning]: [OPEN_ACCEPTED, OPEN_RELATED, NEW],
            [theme.colors.primary]: [UPDATED],
            [theme.colors.lightShade]: [CLOSED, ABORTED, CLOSED_WITHOUT_INFORM],
        };

    const tableColumns: WfoTableColumnConfig<ServiceTicketDefinition> = {
        statusColor: {
            columnType: ColumnType.CONTROL,
            disableDefaultCellStyle: true,
            width: '4px',
            renderControl: (row) => {
                return (
                    <WfoStatusColorField
                        color={getColorForState(
                            serviceTicketColorMappings,
                            row.process_state,
                        )}
                    />
                );
            },
        },
        jira_ticket_id: {
            columnType: ColumnType.DATA,
            label: t('jiraTicketId'),
            width: '100px',
            renderData: (value, object) => (
                <SurfTransitionActionBadge
                    transitionAction={object.transition_action ?? null}
                    processState={object.process_state}
                    serviceTicketId={object._id}
                    jiraTicketId={value}
                />
            ),
            isSortable: true,
        },
        priority: {
            columnType: ColumnType.DATA,
            label: t('priority'),
            width: '50px',
        },
        title_nl: {
            columnType: ColumnType.DATA,
            label: t('titleNl'),
            width: '300px',
        },
        process_state: {
            columnType: ColumnType.DATA,
            label: t('processState'),
            width: '100px',
            renderData: (value, object) => (
                <SurfServiceTicketStatusBadge
                    serviceTicketState={object.process_state}
                />
            ),
        },
        opened_by: {
            columnType: ColumnType.DATA,
            label: t('openedBy'),
            width: '150px',
        },
        start_date: {
            columnType: ColumnType.DATA,
            label: t('startDate'),
            width: '150px',
            renderData: (date, object) => {
                return object.create_date > date ? (
                    <EuiText color={theme.colors.dangerText} size={'s'}>
                        {formatDate(date)}
                    </EuiText>
                ) : (
                    <EuiText size="s">{formatDate(date)}</EuiText>
                );
            },
        },
        create_date: {
            columnType: ColumnType.DATA,
            label: t('createDate'),
            width: '150px',
            renderData: formatDate,
        },
        last_update_time: {
            columnType: ColumnType.DATA,
            label: t('lastUpdateTime'),
            width: '150px',
            renderData: formatDate,
        },
        isDeletable: {
            columnType: ColumnType.DATA,
            label: '',
            width: '36px',
            renderData: (_, object) => {
                return (
                    <SurfDeleteServiceTicketButton
                        transitionAction={object.transition_action}
                        processState={object.process_state}
                        serviceTicketId={object._id}
                    />
                );
            },
        },
    };

    const sortedData = sortData(data ? [...data] : [], dataSorting);
    const { pageOfItems, totalItemCount } =
        paginateData<ServiceTicketDefinition>(
            sortedData ? sortedData : [],
            pageIndex,
            pageSize,
        );

    const pagination: Pagination = {
        pageIndex: pageIndex,
        pageSize: pageSize,
        totalItemCount: totalItemCount,
        pageSizeOptions: PAGE_SIZES_INCLUDING_SHOW_ALL,
        onChangePage: setPageIndex,
        onChangeItemsPerPage: setPageSize,
    };

    return (
        <WfoTable
            data={pageOfItems ? pageOfItems : []}
            isLoading={isLoading}
            columnConfig={tableColumns}
            pagination={pagination}
            dataSorting={[dataSorting]}
            onUpdateDataSorting={(currentSort) => {
                setDataSorting(currentSort);
            }}
        />
    );
};
