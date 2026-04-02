import React, { FC } from 'react';

import { EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import { EuiLoadingSpinnerSize } from '@elastic/eui/src/components/loading/loading_spinner';
import {
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getNmsMetricStyles } from '@/components';
import { formatTrafficBadgeValue } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';
import { formatTrafficTooltipValue } from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';

export type SurfNmsTrafficBadgeProps = {
    traffic?: number;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    label?: string;
};

export const SurfNmsTrafficBadge: FC<SurfNmsTrafficBadgeProps> = ({
    traffic,
    size,
    isLoading,
    label,
}) => {
    const { theme } = useOrchestratorTheme();
    const { badgeStyle, metricBadgeValueStyle, badgeStyleMedium } =
        getNmsMetricStyles();

    const badge = isLoading ? (
        <EuiLoadingSpinner size={size as EuiLoadingSpinnerSize} />
    ) : (
        <WfoBadge
            textColor={theme.colors.text}
            color={theme.colors.backgroundLightPrimary}
            size={size}
            style={size == 'm' ? badgeStyleMedium : badgeStyle}
        >
            <span style={metricBadgeValueStyle}>
                {formatTrafficBadgeValue(traffic)}
            </span>
        </WfoBadge>
    );

    if (label) {
        const tooltipContent = `${label}: ${formatTrafficTooltipValue(traffic)}`;
        return <EuiToolTip content={tooltipContent}>{badge}</EuiToolTip>;
    }
    return badge;
};
