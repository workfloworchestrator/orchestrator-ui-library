import React, { FC } from 'react';

import { EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import { EuiLoadingSpinnerSize } from '@elastic/eui/src/components/loading/loading_spinner';
import {
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getNmsMetricStyles } from '@/components';
import { NmsServiceStatus } from '@/types';

export type SurfNmsPowerBadgeProps = {
    power?: number;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    label?: string;
};

const formatPowerBadgeValue = (power?: number) =>
    power === undefined ? NmsServiceStatus.NOT_AVAILABLE : power.toFixed(1);

const formatPowerTooltipValue = (power?: number) =>
    power === undefined ? NmsServiceStatus.NOT_AVAILABLE : `${power} dBm`;

export const SurfNmsPowerBadge: FC<SurfNmsPowerBadgeProps> = ({
    power,
    size,
    isLoading,
    label,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const { badgeStyle, metricBadgeValueStyle } = getNmsMetricStyles();

    const badge = isLoading ? (
        <EuiLoadingSpinner size={size as EuiLoadingSpinnerSize} />
    ) : (
        <WfoBadge
            textColor={theme.colors.text}
            color={toSecondaryColor(theme.colors.warning)}
            size={size}
            style={badgeStyle}
        >
            <span style={metricBadgeValueStyle}>
                {formatPowerBadgeValue(power)}
            </span>
        </WfoBadge>
    );

    if (label) {
        const tooltipContent = `${label}: ${formatPowerTooltipValue(power)}`;
        return <EuiToolTip content={tooltipContent}>{badge}</EuiToolTip>;
    }
    return badge;
};
