import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { SurfNmsPowerBadge } from './SurfNmsPowerBadge';
import { getNmsMetricStyles } from './styles';

type PowerBadgesProps = {
    txPower?: number;
    rxPower?: number;
    powerLoading: boolean;
};

export const SurfNmsPowerBadgeGroup: FC<PowerBadgesProps> = ({
    txPower,
    rxPower,
    powerLoading,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const { metricBadgeContainerStyle } = getNmsMetricStyles();

    return (
        <>
            <span style={metricBadgeContainerStyle}>
                <SurfNmsPowerBadge
                    power={txPower}
                    isLoading={powerLoading && txPower === undefined}
                    label={t('txPower')}
                />
            </span>
            <span style={metricBadgeContainerStyle}>
                <SurfNmsPowerBadge
                    power={rxPower}
                    isLoading={powerLoading && rxPower === undefined}
                    label={t('rxPower')}
                />
            </span>
        </>
    );
};
