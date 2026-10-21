import React from 'react';

import { useTranslations } from 'next-intl';

import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    WfoActualWork,
    WfoSummaryCard,
    optionalArrayMapper,
    parseDate,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ACTIVE_SERVICE_TICKET_FILTERS,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { mapPlannedWorkToSummaryCardListItem } from '@/components/SurfSummaryCards/mappers';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useGetAllPlannedWorksQuery } from '@/rtk/endpoints/nmsServicePlannedWork';

export const SurfPlannedWorksSummaryCard = () => {
    const t = useTranslations('startPage.plannedWorks');
    const { theme } = useOrchestratorTheme();

    const { data, isLoading, isFetching } = useGetAllPlannedWorksQuery({
        first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
        after: 0,
        filterBy: ACTIVE_SERVICE_TICKET_FILTERS,
    });
    const { actualWork, upcomingWork } = nmsPlannedWorkGroupMapper(data ?? []);
    const plannedWorkCount = actualWork.length + upcomingWork.length;
    const sortedPlannedWork = [...actualWork, ...upcomingWork].toSorted(
        (a, b) =>
            (parseDate(b.startDate)?.getTime() ?? 0) -
            (parseDate(a.endDate)?.getTime() ?? 0),
    );

    return (
        <WfoSummaryCard
            headerTitle={t('headerTitle')}
            headerValue={isLoading ? '-' : plannedWorkCount}
            headerBadge={{
                iconType: () => (
                    <WfoActualWork
                        color={theme.colors.textGhost}
                        width={26}
                        height={26}
                    />
                ),
                iconColor: theme.colors.primary,
            }}
            listTitle={t('listTitle')}
            listItems={optionalArrayMapper(
                sortedPlannedWork,
                mapPlannedWorkToSummaryCardListItem,
            )}
            button={{
                name: t('buttonText'),
                url: `${PATH_SERVICE_TICKETS}`,
            }}
            isLoading={isLoading}
            isFetching={isFetching}
        />
    );
};
