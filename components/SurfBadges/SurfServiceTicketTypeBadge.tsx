import React, { FC } from 'react';

import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketType } from '@/types';

type SurfServiceTicketTypeBadgeProps = {
    serviceTicketCategory: ServiceTicketType;
};

export const SurfServiceTicketTypeBadge: FC<
    SurfServiceTicketTypeBadgeProps
> = ({ serviceTicketCategory }) => {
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

        switch (serviceTicketCategory) {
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
            {serviceTicketCategory}
        </WfoBadge>
    );
};
