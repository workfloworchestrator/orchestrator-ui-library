import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import {
    WfoArrowDown,
    WfoArrowUp,
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getBlinkColor, getNmsMetricStyles } from '@/components';
import {
    mapBadgeSizeToLoadingSpinnerSize,
    useLoadingTimeout,
    useTemporaryHighlightOnChange,
} from '@/components/SurfBadges/SurfNmsMetricsBadges/utils';
import {
    formatPowerBadgeValue,
    formatPowerTooltipValue,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Ports/utils';

export enum PowerLabel {
    RxPower = 'rxPower',
    TxPower = 'txPower',
}

export type SurfNmsPowerBadgeProps = {
    power?: number;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    isNotApplicable?: boolean;
    label?: PowerLabel;
    customTooltipContent?: string;
};

export const SurfNmsPowerBadge: FC<SurfNmsPowerBadgeProps> = ({
    power,
    size,
    isLoading,
    isNotApplicable,
    label,
    customTooltipContent,
}) => {
    const { theme, toSecondaryColor, isDarkModeActive } =
        useOrchestratorTheme();
    const { badgeStyle, badgeStyleMedium, metricBadgeValueStyle, arrowStyle } =
        getNmsMetricStyles();
    const t = useTranslations('nms.chassis.detail.ports');

    const timeoutReached = useLoadingTimeout();
    const spinnerVisible =
        !isNotApplicable && ((!power && !timeoutReached) || isLoading);

    const isNA = power === undefined;
    const formattedPowerValue = formatPowerBadgeValue(power);
    const { highlight } = useTemporaryHighlightOnChange(formattedPowerValue);
    const baseColor = isNA
        ? theme.colors.lightShade
        : toSecondaryColor(theme.colors.warning);
    const badgeColor =
        !isNA && highlight
            ? getBlinkColor(baseColor, isDarkModeActive)
            : baseColor;

    const badge = spinnerVisible ? (
        <EuiLoadingSpinner size={mapBadgeSizeToLoadingSpinnerSize(size)} />
    ) : (
        <WfoBadge
            textColor={theme.colors.text}
            color={badgeColor}
            size={size}
            style={size == 'm' ? badgeStyleMedium : badgeStyle}
        >
            <span style={metricBadgeValueStyle}>
                {formattedPowerValue}
                {!isNA && (
                    <div style={arrowStyle}>
                        {label === PowerLabel.RxPower ? (
                            <WfoArrowDown width={8} height={8} />
                        ) : (
                            <WfoArrowUp width={8} height={8} />
                        )}
                    </div>
                )}
            </span>
        </WfoBadge>
    );

    const resolvedTooltip =
        customTooltipContent ??
        (label ? `${t(label)}: ${formatPowerTooltipValue(power)}` : undefined);
    if (resolvedTooltip) {
        return <EuiToolTip content={resolvedTooltip}>{badge}</EuiToolTip>;
    }
    return badge;
};
