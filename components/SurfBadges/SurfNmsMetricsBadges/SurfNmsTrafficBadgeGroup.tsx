import React, { FC } from 'react';

import {
    SurfNmsTrafficBadge,
    TrafficLabel,
} from '@/components/SurfBadges/SurfNmsMetricsBadges/SurfNmsTrafficBadge';

import { MetricBadgeWrapper } from './MetricBadgeWrapper';

type TrafficBadgesProps = {
    inTraffic?: number;
    outTraffic?: number;
    trafficLoading: boolean;
    size?: 'xs' | 's' | 'm' | 'relative' | undefined;
};

export const SurfNmsTrafficBadgeGroup: FC<TrafficBadgesProps> = ({
    inTraffic,
    outTraffic,
    trafficLoading,
    size,
}) => {
    return (
        <>
            <MetricBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={inTraffic}
                    isLoading={trafficLoading}
                    label={TrafficLabel.InTraffic}
                    size={size}
                />
            </MetricBadgeWrapper>
            <MetricBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={outTraffic}
                    isLoading={trafficLoading}
                    label={TrafficLabel.OutTraffic}
                    size={size}
                />
            </MetricBadgeWrapper>
        </>
    );
};
