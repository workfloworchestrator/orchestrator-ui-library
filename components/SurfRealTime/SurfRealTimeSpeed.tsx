import React, { useEffect, useState } from 'react';

import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsTrafficBadgeGroup } from '@/components';
import { useStreamTraffic } from '@/rtk/endpoints/gnmiWebsocket';

import { getSurfRealTimeSpeedStyles } from './styles';

interface SurfRealTimeSpeedProps {
    shouldShowPortTab?: '' | undefined | boolean;
    subscriptionId: string;
    size?: 'xs' | 's' | 'm';
}

export const SurfRealTimeSpeed = ({
    subscriptionId,
    size = 'm',
}: SurfRealTimeSpeedProps) => {
    const { containerStyle } = useWithOrchestratorTheme(
        getSurfRealTimeSpeedStyles,
    );

    const [speedIn, setSpeedIn] = useState(0);
    const [speedOut, setSpeedOut] = useState(0);
    const { data: metricStatuses = [], isLoading } = useStreamTraffic([
        subscriptionId,
    ]);

    useEffect(() => {
        if (metricStatuses.length === 0) return;

        // Aggregate values per type
        let totalIn = 0;
        let totalOut = 0;

        for (const message of metricStatuses) {
            if (message.type.includes('in-octets')) {
                totalIn += Number(message.rate) || 0;
            }

            if (message.type.includes('out-octets')) {
                totalOut += Number(message.rate) || 0;
            }
        }
        if (totalIn !== 0) setSpeedIn(totalIn);
        if (totalOut !== 0) setSpeedOut(totalOut);
    }, [metricStatuses]);

    if (!subscriptionId) {
        return <></>;
    }

    return (
        <div css={containerStyle}>
            <SurfNmsTrafficBadgeGroup
                trafficLoading={isLoading}
                inTraffic={speedIn}
                outTraffic={speedOut}
                size={size}
            />
        </div>
    );
};
