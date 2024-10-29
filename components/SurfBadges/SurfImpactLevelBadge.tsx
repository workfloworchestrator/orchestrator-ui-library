import React, { FC } from 'react';

import { TextSize } from '@elastic/eui/src/components/text/text';
import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { Impact, ImpactNotificationLevel } from '@/types';

export type WfoProcessStatusBadgeProps = {
    impactedObjectImpact: ImpactNotificationLevel | Impact;
    size?: TextSize;
    isOverride?: boolean;
};

export const SurfImpactLevelBadge: FC<WfoProcessStatusBadgeProps> = ({
    impactedObjectImpact,
    size,
    isOverride,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const impactLowercase = impactedObjectImpact.toLowerCase();

    const getBadgeColorFromImpactLevel = () => {
        const {
            lightShade,
            success,
            successText,
            text,
            warning,
            warningText,
            danger,
            dangerText,
        } = theme.colors;

        switch (impactLowercase) {
            case Impact.NO_IMPACT:
                return {
                    badgeColor: toSecondaryColor(success),
                    textColor: successText,
                };
            case Impact.RESILIENCE_LOSS:
            case ImpactNotificationLevel.RESILIENCE_LOSS:
            case Impact.REDUCED_REDUNDANCY:
            case ImpactNotificationLevel.REDUCED_REDUNDANCY:
                return {
                    badgeColor: toSecondaryColor(warning),
                    textColor: warningText,
                };
            case Impact.DOWN:
            case ImpactNotificationLevel.DOWN:
                return {
                    badgeColor: toSecondaryColor(danger),
                    textColor: dangerText,
                };
            default:
                return {
                    badgeColor: toSecondaryColor(lightShade),
                    textColor: text,
                };
        }
    };

    const { badgeColor, textColor } = getBadgeColorFromImpactLevel();
    const badgeText = isOverride ? impactLowercase + ' *' : impactLowercase;

    return (
        <WfoBadge textColor={textColor} color={badgeColor} size={size ?? 'xs'}>
            {badgeText}
        </WfoBadge>
    );
};
