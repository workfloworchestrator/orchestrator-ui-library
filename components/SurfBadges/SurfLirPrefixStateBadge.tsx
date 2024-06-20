import React, { FC } from 'react';

import {
    WfoBadge,
    ipamStates,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { IpamState } from '@/types';

export type SurfLirPrefixStateBadgeProps = {
    state: IpamState;
};

export const SurfLirPrefixStateBadge: FC<SurfLirPrefixStateBadgeProps> = ({
    state,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    const getBadgeColorFromNmsServiceStatus = (ipamState: IpamState) => {
        const {
            success,
            successText,
            lightShade,
            text,
            warningText,
            warning,
            primaryText,
            primary,
        } = theme.colors;

        switch (ipamState) {
            case IpamState.FREE:
                return {
                    badgeColor: toSecondaryColor(success),
                    textColor: successText,
                };
            case IpamState.ALLOCATED:
                return {
                    badgeColor: toSecondaryColor(primary),
                    textColor: primaryText,
                };
            case IpamState.PLANNED:
                return {
                    badgeColor: toSecondaryColor(warning),
                    textColor: warningText,
                };
            default:
                return {
                    badgeColor: lightShade,
                    textColor: text,
                };
        }
    };

    const { badgeColor, textColor } = getBadgeColorFromNmsServiceStatus(state);

    return (
        <WfoBadge textColor={textColor} color={badgeColor}>
            {ipamStates[state]}
        </WfoBadge>
    );
};
