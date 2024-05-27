import React, { FC } from 'react';

import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsServiceStatus } from '@/types';

export type WfoNmsServiceStatusBadgeProps = {
    serviceStatus: NmsServiceStatus;
};

export const SurfNmsServiceStatusBadge: FC<WfoNmsServiceStatusBadgeProps> = ({
    serviceStatus,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const getBadgeColorFromNmsServiceStatus = (status: NmsServiceStatus) => {
        const { danger, dangerText, success, successText, lightShade, text } =
            theme.colors;

        switch (status.toUpperCase()) {
            case NmsServiceStatus.UP:
                return {
                    badgeColor: toSecondaryColor(success),
                    textColor: successText,
                };
            case NmsServiceStatus.DOWN:
                return {
                    badgeColor: toSecondaryColor(danger),
                    textColor: dangerText,
                };
            case NmsServiceStatus.NOT_AVAILABLE:
            default:
                return {
                    badgeColor: lightShade,
                    textColor: text,
                };
        }
    };

    const { badgeColor, textColor } =
        getBadgeColorFromNmsServiceStatus(serviceStatus);

    return (
        <WfoBadge textColor={textColor} color={badgeColor}>
            {serviceStatus.toUpperCase()}
        </WfoBadge>
    );
};
