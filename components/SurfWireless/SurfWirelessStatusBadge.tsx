import React, { FC } from 'react';

import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WirelessStatus } from '@/types';

import {
    WirelessStatusSeverity,
    getWirelessStatusSeverity,
} from './wirelessStatusSeverity';

export type SurfWirelessStatusBadgeProps = {
    status: WirelessStatus | string;
    // Defaults to the location status mapping; the comparison tab passes its own for match statuses.
    severity?: WirelessStatusSeverity;
};

export const SurfWirelessStatusBadge: FC<SurfWirelessStatusBadgeProps> = ({
    status,
    severity = getWirelessStatusSeverity(status),
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const getBadgeColors = () => {
        const {
            success,
            successText,
            warning,
            warningText,
            danger,
            dangerText,
            lightShade,
            text,
        } = theme.colors;

        switch (severity) {
            case 'ok':
                return {
                    badgeColor: toSecondaryColor(success),
                    textColor: successText,
                };
            case 'warning':
                return {
                    badgeColor: toSecondaryColor(warning),
                    textColor: warningText,
                };
            case 'danger':
                return {
                    badgeColor: toSecondaryColor(danger),
                    textColor: dangerText,
                };
            default:
                return { badgeColor: lightShade, textColor: text };
        }
    };

    const { badgeColor, textColor } = getBadgeColors();

    return (
        <WfoBadge textColor={textColor} color={badgeColor}>
            {status}
        </WfoBadge>
    );
};
