import React, { useEffect, useMemo, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiButtonIcon, EuiToolTip } from '@elastic/eui';
import {
    ColumnType,
    DEFAULT_PAGE_SIZE,
    DEFAULT_PAGE_SIZES,
    DataDisplayParams,
    Pagination,
    PolicyResource,
    TableColumnKeys,
    WfoAdvancedTable,
    WfoAdvancedTableColumnConfig,
    WfoDataSorting,
    WfoNoResults,
    WfoSearchStrikethrough,
    WfoWrench,
    getTableConfigFromLocalStorage,
    getWfoTableStyles,
    mapRtkErrorToWfoError,
    setTableConfigToLocalStorage,
    useOrchestratorTheme,
    usePolicy,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    OloCircuitSortableField,
    OloCircuitTableRow,
    mapOloCircuitToTableRow,
    toggleExpandedOloCircuitId,
} from '@/components/SurfNms/SurfNmsFibers/fiberListUtils';
import { getSurfNmsFibersListStyles } from '@/components/SurfNms/SurfNmsFibers/styles';
import { WfoTdFullWidth } from '@/components/WfoNestedTable/WfoTdFullWidth';
import { getWfoNestedTableStyles } from '@/components/WfoNestedTable/styles';
import {
    FIBER_PLANNED_WORK_TASK_OLO_CIRCUIT_ID,
    PATH_NMS_SERVICES,
} from '@/constants-surf';
import {
    OloCircuit,
    OloCircuitQueryVariables,
    useGetOloCircuitsQuery,
} from '@/rtk/endpoints/oloCircuits';

type SurfNmsFiberCorelinksProps = {
    corelinks: OloCircuit['corelinks'];
};

export type SurfNmsFibersListProps = {
    defaultHiddenColumns: TableColumnKeys<OloCircuitTableRow> | undefined;
    localStorageKey: string;
    dataDisplayParams: DataDisplayParams<OloCircuitTableRow>;
    setDataDisplayParam: <
        DisplayParamKey extends keyof DataDisplayParams<OloCircuitTableRow>,
    >(
        prop: DisplayParamKey,
        value: DataDisplayParams<OloCircuitTableRow>[DisplayParamKey],
    ) => void;
};

const SurfNmsFiberCorelinks = ({ corelinks }: SurfNmsFiberCorelinksProps) => {
    const t = useTranslations('nms.fibers');
    const { theme } = useOrchestratorTheme();
    const { rowStyle, expandedRowStyle, cellStyle } =
        useWithOrchestratorTheme(getWfoTableStyles);
    const { firstColumnLeftMarginStyle } = useWithOrchestratorTheme(
        getWfoNestedTableStyles,
    );
    const {
        corelinksCellStyle,
        noCorelinksStyle,
        corelinksListStyle,
        corelinkItemStyle,
        corelinkLinkStyle,
        maintenanceIconStyle,
    } = useWithOrchestratorTheme(getSurfNmsFibersListStyles);
    return (
        <tr css={[rowStyle, expandedRowStyle]}>
            <WfoTdFullWidth
                css={[
                    cellStyle,
                    firstColumnLeftMarginStyle,
                    corelinksCellStyle,
                ]}
            >
                <div>
                    {!corelinks.length ? (
                        <div css={noCorelinksStyle}>
                            <WfoSearchStrikethrough color={theme.colors.link} />
                            {t('noCorelinks')}
                        </div>
                    ) : (
                        <ul css={corelinksListStyle}>
                            {corelinks.map(
                                ({
                                    subscriptionId,
                                    description,
                                    maintenanceMode,
                                }) => (
                                    <li
                                        key={subscriptionId}
                                        css={corelinkItemStyle}
                                    >
                                        <Link
                                            href={`${PATH_NMS_SERVICES}/${subscriptionId}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            css={corelinkLinkStyle}
                                        >
                                            {description}
                                        </Link>
                                        {maintenanceMode ? (
                                            <span
                                                role="img"
                                                aria-label={t(
                                                    'maintenanceMode',
                                                )}
                                                css={maintenanceIconStyle}
                                            >
                                                <WfoWrench
                                                    width={16}
                                                    height={16}
                                                />
                                            </span>
                                        ) : null}
                                    </li>
                                ),
                            )}
                        </ul>
                    )}
                </div>
            </WfoTdFullWidth>
        </tr>
    );
};

export const SurfNmsFibersList = ({
    dataDisplayParams,
    defaultHiddenColumns,
    localStorageKey,
    setDataDisplayParam,
}: SurfNmsFibersListProps) => {
    const t = useTranslations('nms.fibers');
    const { isAllowed } = usePolicy();
    const isAllowedToStartTask = isAllowed(PolicyResource.TASKS_CREATE);

    const { pageIndex, pageSize, queryString, sortBy } = dataDisplayParams;
    const [expandedCircuitIds, setExpandedCircuitIds] = useState<number[]>([]);
    const queryVariables: OloCircuitQueryVariables = {
        first: pageSize,
        after: pageIndex * pageSize,
        sortBy: {
            field: sortBy.field as keyof OloCircuit,
            order: sortBy.order,
        },
        query: queryString || undefined,
    };
    const { data, isFetching, error } = useGetOloCircuitsQuery(queryVariables);

    const { circuits = [], pageInfo } = data || {};
    const pageRows = useMemo(
        () => circuits.map(mapOloCircuitToTableRow),
        [circuits],
    );

    useEffect(() => {
        if (
            data &&
            !isFetching &&
            !error &&
            pageInfo?.totalItems === 0 &&
            pageIndex > 0
        ) {
            setDataDisplayParam('pageIndex', 0);
        }
    }, [
        data,
        error,
        isFetching,
        pageIndex,
        pageInfo?.totalItems,
        setDataDisplayParam,
    ]);

    const toggleCircuitExpansion = (id: number) => {
        setExpandedCircuitIds((currentIds) =>
            toggleExpandedOloCircuitId(currentIds, id),
        );
    };

    const columnConfig: WfoAdvancedTableColumnConfig<OloCircuitTableRow> = {
        expand: {
            columnType: ColumnType.CONTROL,
            width: '40px',
            renderControl: ({ id }) => {
                const isExpanded = expandedCircuitIds.includes(id);

                return (
                    <EuiButtonIcon
                        aria-label={t(isExpanded ? 'collapse' : 'expand')}
                        iconType={
                            isExpanded
                                ? 'chevronSingleDown'
                                : 'chevronSingleRight'
                        }
                        onClick={() => toggleCircuitExpansion(id)}
                    />
                );
            },
        },
        planWork: {
            columnType: ColumnType.CONTROL,
            width: '40px',
            renderControl: ({ id, corelinkCount }) => {
                const hasActiveCorelinks = (corelinkCount ?? 0) > 0;

                return (
                    <EuiToolTip
                        content={
                            hasActiveCorelinks
                                ? t('planMaintenance')
                                : t('noCorelinks')
                        }
                    >
                        <EuiButtonIcon
                            aria-label={t('planMaintenance')}
                            iconType="wrench"
                            href={
                                hasActiveCorelinks && isAllowedToStartTask
                                    ? `${FIBER_PLANNED_WORK_TASK_OLO_CIRCUIT_ID}${id}`
                                    : undefined
                            }
                            isDisabled={
                                !hasActiveCorelinks || !isAllowedToStartTask
                            }
                        />
                    </EuiToolTip>
                );
            },
        },
        name: {
            columnType: ColumnType.DATA,
            label: t('name'),
            width: '300px',
            isSortable: true,
        },
        corelinkCount: {
            columnType: ColumnType.DATA,
            label: t('corelinks'),
            width: '125px',
            isSortable: true,
            renderData: (count) => count ?? '-',
        },
        circuit: {
            columnType: ColumnType.DATA,
            label: t('circuit'),
            width: '200px',
            isSortable: true,
            renderData: (circuit) => circuit ?? '-',
        },
        vendors: {
            columnType: ColumnType.DATA,
            label: t('vendors'),
            width: '200px',
            isSortable: true,
            renderData: (vendors) => vendors.join(', '),
        },
        siteA: {
            columnType: ColumnType.DATA,
            label: t('siteA'),
            width: '200px',
            isSortable: true,
            renderData: (site) => site ?? '-',
        },
        siteB: {
            columnType: ColumnType.DATA,
            label: t('siteB'),
            width: '200px',
            isSortable: true,
            renderData: (site) => site ?? '-',
        },
        status: {
            columnType: ColumnType.DATA,
            label: t('status'),
            width: '150px',
            isSortable: true,
            renderData: (status) => status ?? '-',
        },
        lengthM: {
            columnType: ColumnType.DATA,
            label: t('length'),
            width: '125px',
            isSortable: true,
            renderData: (length) => length ?? '-',
        },
    };

    const uniqueRowIdToExpandedRowMap = pageRows.reduce<
        Record<string, React.ReactNode>
    >((expandedRows, circuit) => {
        if (expandedCircuitIds.includes(circuit.id)) {
            return {
                ...expandedRows,
                [circuit.rowKey]: (
                    <SurfNmsFiberCorelinks corelinks={circuit.corelinks} />
                ),
            };
        }

        return expandedRows;
    }, {});

    const handlePageSizeChange = (nextPageSize: number) => {
        const storedTableConfig =
            getTableConfigFromLocalStorage<OloCircuitTableRow>(localStorageKey);

        if (storedTableConfig || nextPageSize !== DEFAULT_PAGE_SIZE) {
            setTableConfigToLocalStorage(localStorageKey, {
                hiddenColumns: storedTableConfig?.hiddenColumns ?? [],
                selectedPageSize: nextPageSize,
            });
        }
        setDataDisplayParam('pageSize', nextPageSize);
        setDataDisplayParam('pageIndex', 0);
    };

    const pagination: Pagination = {
        pageIndex,
        pageSize,
        pageSizeOptions: DEFAULT_PAGE_SIZES,
        totalItemCount: pageInfo?.totalItems ?? 0,
        onChangePage: (nextPageIndex) =>
            setDataDisplayParam('pageIndex', nextPageIndex),
        onChangeItemsPerPage: handlePageSizeChange,
    };

    const dataSorting: WfoDataSorting<OloCircuitTableRow> = {
        field: sortBy.field,
        sortOrder: sortBy.order,
    };

    if (!isFetching && !circuits.length && !queryString && !error) {
        return (
            <WfoNoResults
                text={t('noCircuits')}
                icon={<WfoSearchStrikethrough />}
            />
        );
    }

    return (
        <WfoAdvancedTable<OloCircuitTableRow>
            data={!isFetching ? pageRows : []}
            tableColumnConfig={columnConfig}
            pagination={pagination}
            dataSorting={[dataSorting]}
            isLoading={isFetching}
            localStorageKey={localStorageKey}
            onUpdateDataSorting={({ field, sortOrder: nextSortOrder }) => {
                setDataDisplayParam('sortBy', {
                    field: field as OloCircuitSortableField,
                    order: nextSortOrder,
                });
                setDataDisplayParam('pageIndex', 0);
            }}
            onUpdateQueryString={(nextQuery) => {
                setDataDisplayParam('queryString', nextQuery);
                setDataDisplayParam('pageIndex', 0);
            }}
            defaultHiddenColumns={defaultHiddenColumns}
            queryString={queryString}
            detailModal={false}
            rowExpandingConfiguration={{
                uniqueRowId: 'rowKey',
                uniqueRowIdToExpandedRowMap,
            }}
            error={mapRtkErrorToWfoError(error)}
        />
    );
};
