import React, { FC } from 'react';

import { MetricBadgeWrapper } from './MetricBadgeWrapper';
import { PowerLabel, SurfNmsPowerBadge } from './SurfNmsPowerBadge';

interface PowerBadgesProps {
    txPower?: number;
    rxPower?: number;
    powerLoading: boolean;
    notApplicableMessage?: string;
    size?: 'xs' | 's' | 'm' | 'relative' | undefined;
}

export const SurfNmsPowerBadgeGroup: FC<PowerBadgesProps> = ({
    txPower,
    rxPower,
    powerLoading,
    notApplicableMessage,
    size = 'xs',
}) => {
    return (
        <>
            <MetricBadgeWrapper size={size}>
                <SurfNmsPowerBadge
                    power={rxPower}
                    isLoading={
                        !notApplicableMessage &&
                        powerLoading &&
                        rxPower === undefined
                    }
                    label={PowerLabel.RxPower}
                    customTooltipContent={notApplicableMessage}
                    size={size}
                />
            </MetricBadgeWrapper>
            <MetricBadgeWrapper size={size}>
                <SurfNmsPowerBadge
                    power={txPower}
                    isLoading={
                        !notApplicableMessage &&
                        powerLoading &&
                        txPower === undefined
                    }
                    label={PowerLabel.TxPower}
                    customTooltipContent={notApplicableMessage}
                    size={size}
                />
            </MetricBadgeWrapper>
        </>
    );
};
