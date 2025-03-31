import React from 'react';

import { useTranslations } from 'next-intl';

import {
    WfoActualWork,
    WfoSummaryCard,
    optionalArrayMapper,
    parseDate,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { nmsPlannedWorkGroupMapper } from '@/components';
import { mapPlannedWorkToSummaryCardListItem } from '@/components/SurfSummaryCards/mappers';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import { useGetAllPlannedWorksQuery } from '@/rtk/endpoints/nmsServicePlannedWork';

export const SurfPlannedWorksSummaryCard = () => {
    const t = useTranslations('startPage.plannedWorks');
    const { theme } = useOrchestratorTheme();

    const { data, isLoading, isFetching } = useGetAllPlannedWorksQuery();
    const { actualWork, upcomingWork } = nmsPlannedWorkGroupMapper(data ?? []);
    const plannedWorkCount = actualWork.length + upcomingWork.length;
    const sortedPlannedWork = [...actualWork, ...upcomingWork].toSorted(
        (a, b) =>
            (parseDate(b.startTimestamp)?.getTime() ?? 0) -
            (parseDate(a.startTimestamp)?.getTime() ?? 0),
    );

    return (
        <WfoSummaryCard
            headerTitle={t('headerTitle')}
            headerValue={isLoading ? '-' : plannedWorkCount}
            headerBadge={{
                iconType: () => (
                    <WfoActualWork
                        color={theme.colors.ghost}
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
