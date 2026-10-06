import React, { FC } from 'react';

import { EuiFlexGroup, EuiSpacer, EuiText } from '@elastic/eui';

import { SurfNmsPlannedWorkCard } from '@/components';
import { NmsPlannedWork } from '@/rtk/endpoints/nmsServicePlannedWork';
import { NmsWorkPeriod } from '@/types';

interface SurfNmsPlannedWorkSectionProps {
    work: NmsPlannedWork[];
    period: NmsWorkPeriod;
    title: string;
    noWorkMessage: string;
}

export const SurfNmsPlannedWorkSection: FC<SurfNmsPlannedWorkSectionProps> = ({
    work,
    period,
    title,
    noWorkMessage,
}) => {
    return (
        <>
            <EuiText size="m">
                <h4>{title}</h4>
            </EuiText>
            <EuiSpacer size="s" />
            <EuiFlexGroup gutterSize="m" direction="column">
                {work.length > 0 ? (
                    work.map((work: NmsPlannedWork) => (
                        <SurfNmsPlannedWorkCard
                            period={period}
                            key={work.id}
                            plannedWork={work}
                        />
                    ))
                ) : (
                    <EuiText size="m" color={'subdued'}>
                        {noWorkMessage}
                    </EuiText>
                )}
            </EuiFlexGroup>
            <EuiSpacer size="l" />
        </>
    );
};
