import React, { FC } from 'react';

import { EuiFlexGroup } from '@elastic/eui';

import {
    SurfNmsPowerBadgeGroup,
    SurfNmsStatusBadgeGroup,
    SurfNmsTrafficBadgeGroup,
} from '@/components';
import { NmsServiceStatus } from '@/types';

type PortStatusBadgesProps = {
    interfaceName: string;
    adminStatus: NmsServiceStatus;
    operationalStatus: NmsServiceStatus;
    txPower?: number;
    rxPower?: number;
    inTraffic?: number;
    outTraffic?: number;
    statusesLoading: boolean;
    powerLoading: boolean;
    trafficLoading: boolean;
};

export const SurfNmsPortStatusBadges: FC<PortStatusBadgesProps> = ({
    interfaceName,
    adminStatus,
    operationalStatus,
    txPower,
    rxPower,
    inTraffic,
    outTraffic,
    statusesLoading,
    powerLoading,
    trafficLoading,
}) => {
    const isAeInterface = interfaceName.toLowerCase().startsWith('ae');

    return (
        <EuiFlexGroup gutterSize="xs" responsive={false}>
            <SurfNmsStatusBadgeGroup
                adminStatus={adminStatus}
                operationalStatus={operationalStatus}
                statusesLoading={statusesLoading}
            />
            {!isAeInterface && (
                <SurfNmsPowerBadgeGroup
                    txPower={txPower}
                    rxPower={rxPower}
                    powerLoading={powerLoading}
                />
            )}
            <SurfNmsTrafficBadgeGroup
                inTraffic={inTraffic}
                outTraffic={outTraffic}
                trafficLoading={trafficLoading}
            />
        </EuiFlexGroup>
    );
};
