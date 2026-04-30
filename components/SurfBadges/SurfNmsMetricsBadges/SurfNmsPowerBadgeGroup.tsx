import React, { FC } from 'react';

import { PowerLabel, SurfNmsPowerBadge } from './SurfNmsPowerBadge';
import { getNmsMetricStyles } from './styles';

interface PowerBadgesProps {
    txPower?: number;
    rxPower?: number;
    powerLoading: boolean;
    notApplicableMessage?: string;
}

export const SurfNmsPowerBadgeGroup: FC<PowerBadgesProps> = ({
    txPower,
    rxPower,
    powerLoading,
    notApplicableMessage,
}) => {
    const { metricBadgeContainerStyle } = getNmsMetricStyles();

    return (
        <>
            <span style={metricBadgeContainerStyle}>
                <SurfNmsPowerBadge
                    power={rxPower}
                    isLoading={
                        !notApplicableMessage &&
                        powerLoading &&
                        rxPower === undefined
                    }
                    label={PowerLabel.RxPower}
                    customTooltipContent={notApplicableMessage}
                />
            </span>
            <span style={metricBadgeContainerStyle}>
                <SurfNmsPowerBadge
                    power={txPower}
                    isLoading={
                        !notApplicableMessage &&
                        powerLoading &&
                        txPower === undefined
                    }
                    label={PowerLabel.TxPower}
                    customTooltipContent={notApplicableMessage}
                />
            </span>
        </>
    );
};
