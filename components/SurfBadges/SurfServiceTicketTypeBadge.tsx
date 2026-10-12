import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ServiceTicketType } from '@/types';

type SurfServiceTicketTypeBadgeProps = {
    serviceTicketType: keyof typeof ServiceTicketType;
};

export const SurfServiceTicketTypeBadge: FC<
    SurfServiceTicketTypeBadgeProps
> = ({ serviceTicketType }) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const t = useTranslations('cim.serviceTickets.ticketTypes');

    const getBadgeFromServiceTicketType = () => {
        const {
            primary,
            primaryText,
            warning,
            warningText,
            danger,
            dangerText,
        } = theme.colors;

        switch (ServiceTicketType[serviceTicketType]) {
            case ServiceTicketType.INCIDENT:
                return {
                    label: t('incident'),
                    badgeColor: toSecondaryColor(warning),
                    textColor: warningText,
                };
            case ServiceTicketType.MAJOR_DISRUPTION:
                return {
                    label: t('majorDisruption'),
                    badgeColor: toSecondaryColor(danger),
                    textColor: dangerText,
                };
            case ServiceTicketType.PLANNED_WORK:
                return {
                    label: t('plannedWork'),
                    badgeColor: toSecondaryColor(primary),
                    textColor: primaryText,
                };
            default:
                return {
                    label: serviceTicketType,
                    badgeColor: toSecondaryColor(primary),
                    textColor: primaryText,
                };
        }
    };

    const { label, badgeColor, textColor } = getBadgeFromServiceTicketType();

    return (
        <WfoBadge textColor={textColor} color={badgeColor}>
            {label}
        </WfoBadge>
    );
};
