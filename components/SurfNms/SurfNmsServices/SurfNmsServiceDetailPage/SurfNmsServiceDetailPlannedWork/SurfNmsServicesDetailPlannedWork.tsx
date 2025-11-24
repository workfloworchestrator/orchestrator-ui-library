import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import { WfoLoading } from '@orchestrator-ui/orchestrator-ui-components';

import {
    NUMBER_OF_UPCOMING_DAYS,
    SurfNmsPlannedWorkSection,
} from '@/components';
import { GroupedPlannedWork, NmsWorkPeriod, NmsWorkSection } from '@/types';

interface SurfNmsServicesDetailPlannedWorkProps {
    groupedPlannedWork: GroupedPlannedWork;
    isLoading: boolean;
}

export const SurfNmsServicesDetailPlannedWork: FC<
    SurfNmsServicesDetailPlannedWorkProps
> = ({ groupedPlannedWork, isLoading }) => {
    const t = useTranslations('nms.services.plannedWork');

    const { actualWork, upcomingWork, pastWork } = groupedPlannedWork;

    const sections = [
        {
            work: actualWork,
            workPeriod: NmsWorkPeriod.ACTUAL_WORK,
            title: t('actualPlannedWorkOrIncidents'),
            noWorkMessage: t('noActualWork'),
        },
        {
            work: upcomingWork,
            workPeriod: NmsWorkPeriod.UPCOMING_WORK,
            title: t('upcoming') + ` ${NUMBER_OF_UPCOMING_DAYS} ` + t('days'),
            noWorkMessage:
                t('noUpcomingWork') +
                ` ${NUMBER_OF_UPCOMING_DAYS} ` +
                t('days'),
        },
        {
            work: pastWork,
            workPeriod: NmsWorkPeriod.PAST_WORK,
            title: t('lastYear'),
            noWorkMessage: t('noWorkLastYear'),
        },
    ];

    if (isLoading) {
        return <WfoLoading />;
    }

    return (
        <>
            <EuiSpacer size="m" />
            {sections.map((section: NmsWorkSection) => (
                <SurfNmsPlannedWorkSection
                    key={section.workPeriod}
                    work={section.work}
                    period={section.workPeriod}
                    title={section.title}
                    noWorkMessage={section.noWorkMessage}
                />
            ))}
        </>
    );
};
