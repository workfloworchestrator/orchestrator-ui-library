import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { SurfNmsTrafficBadge } from '@/components/SurfBadges/SurfNmsMetricsBadges/SurfNmsTrafficBadge';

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
    const t = useTranslations('nms.chassis.detail.ports');

    return (
        <>
            <TrafficBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={inTraffic}
                    isLoading={trafficLoading}
                    label={t('inTraffic')}
                    size={size}
                />
            </TrafficBadgeWrapper>
            <TrafficBadgeWrapper size={size}>
                <SurfNmsTrafficBadge
                    traffic={outTraffic}
                    isLoading={trafficLoading}
                    label={t('outTraffic')}
                    size={size}
                />
            </TrafficBadgeWrapper>
        </>
    );
};
