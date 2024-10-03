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
        <WfoBadge textColor={textColor} color={badgeColor} size={size}>
            {serviceStatus.toUpperCase()}
        </WfoBadge>
    );
};
