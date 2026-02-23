import React, { useEffect, useState } from 'react';

import { EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { useStreamTraffic } from '@/rtk/endpoints/gnmiWebsocket';

import { getSurfRealTimeSpeedStyles } from './styles';

function formatRateFromWs(rateOctetsPerSec: number): string {
    if (!rateOctetsPerSec || rateOctetsPerSec <= 0) return '0 kbit/s';

    const bitsPerSec = rateOctetsPerSec * 8;
    const decimals = 2;
    const G_BIT = Math.pow(10, 9);
    const M_BIT = Math.pow(10, 6);
    const K_BIT = Math.pow(10, 3);

    if (bitsPerSec >= G_BIT) {
        return (bitsPerSec / G_BIT).toFixed(decimals) + ' Gbit/s';
    } else if (bitsPerSec >= M_BIT) {
        return (bitsPerSec / M_BIT).toFixed(decimals) + ' Mbit/s';
    } else {
        return (bitsPerSec / K_BIT).toFixed(decimals) + ' kbit/s';
    }
}

interface SurfRealTimeSpeedProps {
    shouldShowPortTab?: '' | undefined | boolean;
    subscriptionId: string;
    size?: 'xs' | 's' | 'm';
}

export const SurfRealTimeSpeed = ({
    subscriptionId,
    size = 's',
}: SurfRealTimeSpeedProps) => {
    const { containerStyle } = useWithOrchestratorTheme(
        getSurfRealTimeSpeedStyles,
    );

    const [speedIn, setSpeedIn] = useState('0.00');
    const [speedOut, setSpeedOut] = useState('0.00');
    const { data: metricStatuses = [] } = useStreamTraffic([subscriptionId]);

    // Whenever portStatuses updates, recalc speeds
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
        if (totalIn !== 0) setSpeedIn(formatRateFromWs(totalIn));

        if (totalOut !== 0) setSpeedOut(formatRateFromWs(totalOut));
    }, [metricStatuses]);

    if (!subscriptionId) {
        return <></>;
    }

    return (
        <div css={containerStyle}>
            <EuiText size={size}>
                <strong>REAL TIME IN</strong> {speedIn}
            </EuiText>
            <EuiText size={size}>
                <strong>REAL TIME OUT</strong> {speedOut}
            </EuiText>
        </div>
    );
};
