import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import { EuiLoadingSpinnerSize } from '@elastic/eui/src/components/loading/loading_spinner';
import {
    WfoArrowDown,
    WfoArrowUp,
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getBlinkColor, getNmsMetricStyles } from '@/components';
import {
    useLoadingTimeout,
    useTemporaryHighlightOnChange,
} from '@/components/SurfBadges/SurfNmsMetricsBadges/utils';
import {
    formatTrafficBadgeValue,
    formatTrafficTooltipValue,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';

export enum TrafficLabel {
    InTraffic = 'inTraffic',
    OutTraffic = 'outTraffic',
}

export type SurfNmsTrafficBadgeProps = {
    traffic: number | undefined;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    label?: TrafficLabel;
};

export const SurfNmsTrafficBadge: FC<SurfNmsTrafficBadgeProps> = ({
    traffic,
    size,
    isLoading,
    label,
}) => {
    const { theme, isDarkModeActive } = useOrchestratorTheme();
    const { badgeStyle, metricBadgeValueStyle, badgeStyleMedium, arrowStyle } =
        getNmsMetricStyles();
    const t = useTranslations('nms.chassis.detail.ports');

    const timeoutReached = useLoadingTimeout();
    const spinnerVisible = (!traffic && !timeoutReached) || isLoading;

    const formattedTrafficValue = formatTrafficBadgeValue(traffic);
    const formattedTrafficTooltipValue = formatTrafficTooltipValue(traffic);
    const { highlight } = useTemporaryHighlightOnChange(formattedTrafficValue);
    const isNA = traffic === undefined;
    const baseColor = theme.colors.backgroundLightPrimary;
    const badgeColor = isNA
        ? theme.colors.lightShade
        : highlight
          ? getBlinkColor(baseColor, isDarkModeActive)
          : baseColor;

    const badge = spinnerVisible ? (
        <EuiLoadingSpinner size={size as EuiLoadingSpinnerSize} />
    ) : (
        <div>
            <WfoBadge
                textColor={theme.colors.text}
                color={badgeColor}
                size={size}
                style={size == 'm' ? badgeStyleMedium : badgeStyle}
            >
                <span style={metricBadgeValueStyle}>
                    {formattedTrafficValue}
                    {!isNA && (
                        <div style={arrowStyle}>
                            {label === TrafficLabel.InTraffic ? (
                                <WfoArrowDown width={8} height={8} />
                            ) : (
                                <WfoArrowUp width={8} height={8} />
                            )}
                        </div>
                    )}
                </span>
            </WfoBadge>
        </div>
    );

    if (label) {
        const tooltipContent = `${t(label)}: ${formattedTrafficTooltipValue}`;
        return <EuiToolTip content={tooltipContent}>{badge}</EuiToolTip>;
    }

    return badge;
};
