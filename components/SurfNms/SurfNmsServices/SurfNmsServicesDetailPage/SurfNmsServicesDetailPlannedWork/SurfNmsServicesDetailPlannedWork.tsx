import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import { WfoLoading } from '@orchestrator-ui/orchestrator-ui-components';

import {
    NUMBER_OF_UPCOMING_DAYS,
    SurfNmsPlannedWorkSection,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { useGetPlannedWorkForServiceQuery } from '@/rtk/endpoints/nmsServicePlannedWork';
import { NmsWorkPeriod, NmsWorkSection } from '@/types';

interface SurfNmsServicesDetailPlannedWorkProps {
    subscriptionId: string;
}

export const SurfNmsServicesDetailPlannedWork: FC<
    SurfNmsServicesDetailPlannedWorkProps
> = ({ subscriptionId }) => {
    const t = useTranslations('nms.services.plannedWork');

    const { data, isLoading } = useGetPlannedWorkForServiceQuery({
        subscriptionIds: [subscriptionId],
    });
    const plannedWorks = data ?? [];

    const { actualWork, upcomingWork, pastWork } =
        nmsPlannedWorkGroupMapper(plannedWorks);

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
