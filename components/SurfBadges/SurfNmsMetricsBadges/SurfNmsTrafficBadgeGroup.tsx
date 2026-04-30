import React, { FC } from 'react';

import {
    SurfNmsTrafficBadge,
    TrafficLabel,
} from '@/components/SurfBadges/SurfNmsMetricsBadges/SurfNmsTrafficBadge';

import { getNmsMetricStyles } from './styles';

type TrafficBadgesProps = {
    inTraffic?: number;
    outTraffic?: number;
    trafficLoading: boolean;
    size?: 'xs' | 's' | 'm';
};

type TrafficBadgeWrapperProps = {
    size?: TrafficBadgesProps['size'];
    children: React.ReactNode;
};

const TrafficBadgeWrapper: FC<TrafficBadgeWrapperProps> = ({
    size,
    children,
}) => {
    const { metricBadgeContainerStyle, metricBadgeMediumContainerStyle } =
        getNmsMetricStyles();

    return (
        <span
            style={
                size === 'm'
                    ? metricBadgeMediumContainerStyle
                    : metricBadgeContainerStyle
            }
        >
            {children}
        </span>
    );
};

export const SurfNmsTrafficBadgeGroup: FC<TrafficBadgesProps> = ({
    inTraffic,
    outTraffic,
    trafficLoading,
    size,
}) => {
    return (
        <>
            <TrafficBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={inTraffic}
                    isLoading={trafficLoading}
                    label={TrafficLabel.InTraffic}
                    size={size}
                />
            </TrafficBadgeWrapper>
            <TrafficBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={outTraffic}
                    isLoading={trafficLoading}
                    label={TrafficLabel.OutTraffic}
                    size={size}
                />
            </TrafficBadgeWrapper>
        </>
    );
};
