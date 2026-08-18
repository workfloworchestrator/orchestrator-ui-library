import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiText } from '@elastic/eui';
import {
    ColumnType,
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    FilterQuery,
    GraphqlQueryVariables,
    Pagination,
    SortOrder,
    TableColumnKeys,
    WfoDataSorting,
    WfoDateTime,
    WfoStatusColorField,
    WfoTable,
    WfoTableColumnConfig,
    formatDate,
    getDataSortHandler,
    getPageIndexChangeHandler,
    getPageSizeChangeHandler,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfServiceTicketStatusBadge } from '@/components';
import { SurfTransitionActionBadge } from '@/components';
import { SurfDeleteServiceTicketButton } from '@/components';
import { SurfServiceTicketTypeBadge } from '@/components';
import { useGetCimTicketsGraphQlQuery } from '@/rtk';
import { ServiceTicketListColumns, ServiceTicketProcessState } from '@/types';
import { ColorMappings, getColorForState } from '@/utils/getColorForState';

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
    alwaysOnFilters?: FilterQuery<ServiceTicketListColumns>[];
    defaultHiddenColumns: TableColumnKeys<ServiceTicketListColumns> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<ServiceTicketListColumns>;
    setDataDisplayParam: <
        DisplayParamKey extends
            keyof DataDisplayParams<ServiceTicketListColumns>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<ServiceTicketListColumns>[DisplayParamKey],
    ) => void;
};

export const SurfServiceTicketsList = ({
    alwaysOnFilters,
    dataDisplayParams,
    setDataDisplayParam,
}: WfoServiceTicketsListProps) => {
    const { theme } = useOrchestratorTheme();
    const t = useTranslations('cim.serviceTickets');
    const { pageSize, pageIndex, sortBy, queryString } = dataDisplayParams;
    const dataSorting: WfoDataSorting<ServiceTicketListColumns> = {
        field: sortBy?.field ?? 'lastUpdateTime',
        sortOrder: sortBy?.order ?? SortOrder.ASC,
    };

    const serviceTicketListQueryVars: GraphqlQueryVariables<ServiceTicketListColumns> =
        {
            first: pageSize,
            after: pageIndex * pageSize,
            sortBy: sortBy,
            filterBy: alwaysOnFilters,
            query: queryString || undefined,
        };

    const { data, isLoading } = useGetCimTicketsGraphQlQuery(
        serviceTicketListQueryVars,
    );

    const serviceTicketColorMappings: ColorMappings<ServiceTicketProcessState> =
        {
            [theme.colors.success]: [OPEN],
            [theme.colors.warning]: [OPEN_ACCEPTED, OPEN_RELATED, NEW],
            [theme.colors.primary]: [UPDATED],
            [theme.colors.lightShade]: [CLOSED, ABORTED, CLOSED_WITHOUT_INFORM],
        };

    const tableColumns: WfoTableColumnConfig<ServiceTicketListColumns> = {
        statusColor: {
            columnType: ColumnType.CONTROL,
            disableDefaultCellStyle: true,
            width: '4px',
            renderControl: (row) => (
                <WfoStatusColorField
                    color={getColorForState(
                        serviceTicketColorMappings,
                        row.processState,
                    )}
                />
            ),
        },
        jiraTicketId: {
            columnType: ColumnType.DATA,
            label: t('jiraTicketId'),
            width: '125px',
            renderData: (value, object) => (
                <SurfTransitionActionBadge
                    transitionAction={object.transitionAction ?? null}
                    processState={object.processState}
                    serviceTicketId={object.id}
                    jiraTicketId={value}
                />
            ),
            renderTooltip: (_, object) => object.id,
            isSortable: true,
        },
        ticket_type: {
            columnType: ColumnType.DATA,
            label: t('type'),
            width: '140px',
            renderData: (value) => (
                <SurfServiceTicketTypeBadge serviceTicketCategory={value} />
            ),
            isSortable: true,
        },
        priority: {
            columnType: ColumnType.DATA,
            label: t('priority'),
            width: '60px',
            isSortable: true,
        },
        titleNl: {
            columnType: ColumnType.DATA,
            label: t('titleNl'),
            width: '300px',
            isSortable: true,
        },
        processState: {
            columnType: ColumnType.DATA,
            label: t('processState'),
            width: '160px',
            renderData: (value, object) => (
                <SurfServiceTicketStatusBadge
                    serviceTicketState={object.processState}
                />
            ),
            isSortable: true,
        },
        openedBy: {
            columnType: ColumnType.DATA,
            label: t('openedBy'),
            width: '180px',
            isSortable: true,
        },
        startDate: {
            columnType: ColumnType.DATA,
            label: t('startDate'),
            width: '160px',
            renderData: (date, object) =>
                object.createDate > date ? (
                    <EuiText color={theme.colors.dangerText} size={'s'}>
                        {formatDate(date)}
                    </EuiText>
                ) : (
                    <EuiText size="s">{formatDate(date)}</EuiText>
                ),
            renderTooltip: formatDate,
            isSortable: true,
        },
        endDate: {
            columnType: ColumnType.DATA,
            label: t('endDate'),
            width: '160px',
            renderData: formatDate,
            renderTooltip: formatDate,
            isSortable: true,
        },
        createDate: {
            columnType: ColumnType.DATA,
            label: t('createDate'),
            width: '95px',
            renderData: (date) => <WfoDateTime dateOrIsoString={date} />,
            renderTooltip: formatDate,
            isSortable: true,
        },
        lastUpdateTime: {
            columnType: ColumnType.DATA,
            label: t('lastUpdateTime'),
            width: '95px',
            renderData: (date) => <WfoDateTime dateOrIsoString={date} />,
            renderTooltip: formatDate,
            isSortable: true,
        },
        isDeletable: {
            columnType: ColumnType.CONTROL,
            label: '',
            width: '36px',
            renderControl: (object) => (
                <SurfDeleteServiceTicketButton
                    transitionAction={object.transitionAction}
                    processState={object.processState}
                    serviceTicketId={object.id}
                />
            ),
        },
    };

    const { serviceTickets, pageInfo } = data || {};

    const pagination: Pagination = {
        pageSize: pageSize,
        pageIndex: pageIndex,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ? pageInfo.totalItems : 0,
        onChangePage: getPageIndexChangeHandler(setDataDisplayParam),
        onChangeItemsPerPage: getPageSizeChangeHandler(setDataDisplayParam),
    };

    return (
        <WfoTable
            data={serviceTickets ?? []}
            isLoading={isLoading}
            columnConfig={tableColumns}
            pagination={pagination}
            dataSorting={[dataSorting]}
            onUpdateDataSorting={getDataSortHandler(setDataDisplayParam)}
        />
    );
};
