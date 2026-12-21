import React from 'react';

import { useTranslations } from 'next-intl';

import {
    Filter,
    PATH_SCHEDULES,
    ScheduledTasksSearchPayload,
    WfoQueryParams,
    WfoSummaryCard,
    WfoWrench,
    getUrlWithQueryParams,
    optionalArrayMapper,
    useGetScheduledTasksSearchQuery,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { mapScheduledTaskToSummaryCardListItem } from '@/components/SurfSummaryCards/mappers';
import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';

const CORELINK_MAINTENANCE_WORKFLOW_NAME = 'modify_core_link_maintenance';
const SUMMARY_CARD_ITEM_COUNT = 5;
const CORELINK_MAINTENANCE_SCHEDULES_CEL = `schedule.workflow_name.contains("${CORELINK_MAINTENANCE_WORKFLOW_NAME}")`;

const corelinkMaintenanceSchedulesFilter = {
    bool: {
        must: [
            { bool: { must: [{ exists: { field: 'schedule.schedule_id' } }] } },
            {
                bool: {
                    must: [
                        {
                            regexp: {
                                'schedule.workflow_name': {
                                    value: `.*${CORELINK_MAINTENANCE_WORKFLOW_NAME}.*`,
                                },
                            },
                        },
                    ],
                },
            },
        ],
    },
} as unknown as Filter;

const corelinkMaintenanceSchedulesSearchPayload: ScheduledTasksSearchPayload = {
    query: '',
    filters: corelinkMaintenanceSchedulesFilter,
    limit: SUMMARY_CARD_ITEM_COUNT,
    order_by: { element: 'schedule.next_run_time', direction: 'asc' },
    columns: ['name', 'nextRunTime'],
    includeSubscription: true,
};

const corelinkMaintenanceSchedulesUrl = getUrlWithQueryParams(PATH_SCHEDULES, {
    [WfoQueryParams.FILTER_STRING]: CORELINK_MAINTENANCE_SCHEDULES_CEL,
});

const corelinkMaintenanceIcon = (
    <WfoWrench width={36} height={36} color="currentColor" />
);

export const SurfScheduledCorelinkMaintenanceSummaryCard = () => {
    const t = useTranslations('startPage.scheduledCorelinkMaintenance');
    const { isAllowed } = usePolicy();
    const isAllowedToViewSchedules = isAllowed(PolicyResourceSurf.SCHEDULES);

    const { data, isLoading, isFetching } = useGetScheduledTasksSearchQuery(
        corelinkMaintenanceSchedulesSearchPayload,
        { skip: !isAllowedToViewSchedules },
    );

    if (!isAllowedToViewSchedules) {
        return null;
    }

    const corelinkMaintenanceSchedulesButton = {
        name: t('buttonText'),
        url: corelinkMaintenanceSchedulesUrl,
    };

    return (
        <WfoSummaryCard
            headerTitle={t('headerTitle')}
            headerValue={data?.pageInfo.totalItems ?? '-'}
            icon={corelinkMaintenanceIcon}
            listTitle={t('listTitle')}
            listItems={optionalArrayMapper(
                data?.searchEdges.map((searchEdge) => searchEdge.node),
                mapScheduledTaskToSummaryCardListItem,
            )}
            button={corelinkMaintenanceSchedulesButton}
            isLoading={isLoading}
            isFetching={isFetching}
        />
    );
};
