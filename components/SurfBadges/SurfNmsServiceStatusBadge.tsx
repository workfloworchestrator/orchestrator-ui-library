import React, { FC } from 'react';

import {
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsServiceStatus } from '@/types';

export type WfoNmsServiceStatusBadgeProps = {
    serviceStatus: NmsServiceStatus;
    size?: WfoBadgeProps['size'];
};

export const SurfNmsServiceStatusBadge: FC<WfoNmsServiceStatusBadgeProps> = ({
    serviceStatus,
    size,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const getBadgeColorFromNmsServiceStatus = (status: NmsServiceStatus) => {
        const { danger, dangerText, success, successText, lightShade, text } =
            theme.colors;

        switch (status.toUpperCase()) {
            case NmsServiceStatus.UP:
                return (
                    <WfoBadge
                        textColor={successText}
                        color={toSecondaryColor(success)}
                        size={size}
                    >
                        UP
                    </WfoBadge>
                );
            case NmsServiceStatus.DOWN:
                return (
                    <WfoBadge
                        textColor={dangerText}
                        color={toSecondaryColor(danger)}
                        size={size}
                    >
                        DN
                    </WfoBadge>
                );
            case NmsServiceStatus.NOT_AVAILABLE:
            default:
                return (
                    <WfoBadge textColor={text} color={lightShade} size={size}>
                        NA
                    </WfoBadge>
                );
        }
    };

    return getBadgeColorFromNmsServiceStatus(serviceStatus);
};
