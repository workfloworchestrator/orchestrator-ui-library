import React, { FC } from 'react';

import {
    WfoBadge,
    snakeToHuman,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketType } from '@/types';

type SurfServiceTicketTypeBadgeProps = {
    serviceTicketType: ServiceTicketType;
};

export const SurfServiceTicketTypeBadge: FC<
    SurfServiceTicketTypeBadgeProps
> = ({ serviceTicketType }) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const getBadgeColorFromServiceTicketType = () => {
        const {
            primary,
            primaryText,
            warning,
            warningText,
            danger,
            dangerText,
        } = theme.colors;

        switch (snakeToHuman(serviceTicketType).toLowerCase()) {
            case ServiceTicketType.PLANNED_WORK:
                return {
                    badgeColor: toSecondaryColor(primary),
                    textColor: primaryText,
                };
            case ServiceTicketType.INCIDENT:
                return {
                    badgeColor: toSecondaryColor(warning),
                    textColor: warningText,
                };
            case ServiceTicketType.MAJOR_DISRUPTION:
                return {
                    badgeColor: toSecondaryColor(danger),
                    textColor: dangerText,
                };
            default:
                return {
                    badgeColor: toSecondaryColor(primary),
                    textColor: primaryText,
                };
        }
    };

    const { badgeColor, textColor } = getBadgeColorFromServiceTicketType();

    return (
        <WfoBadge textColor={textColor} color={badgeColor}>
            {serviceTicketType}
        </WfoBadge>
    );
};
