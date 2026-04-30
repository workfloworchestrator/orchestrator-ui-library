import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import { EuiLoadingSpinnerSize } from '@elastic/eui/src/components/loading/loading_spinner';
import {
    WfoBadge,
    WfoBadgeProps,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getBlinkColor, getNmsMetricStyles } from '@/components';
import {
    useLoadingTimeout,
    useTemporaryHighlightOnChange,
} from '@/components/SurfBadges/SurfNmsMetricsBadges/utils';
import { NmsServiceStatus } from '@/types';

export enum StatusLabel {
    AdminStatus = 'adminStatus',
    OperationalStatus = 'operationalStatus',
}

export interface WfoNmsServiceStatusBadgeProps {
    serviceStatus: NmsServiceStatus;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    label?: StatusLabel;
    fullText?: boolean;
}

export const SurfNmsServiceStatusBadge: FC<WfoNmsServiceStatusBadgeProps> = ({
    serviceStatus,
    size,
    isLoading,
    label,
    fullText = false,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const { theme, toSecondaryColor, isDarkModeActive } =
        useOrchestratorTheme();
    const { metricBadgeStyle } = getNmsMetricStyles();
    const { highlight } = useTemporaryHighlightOnChange(serviceStatus);

    const timeoutReached = useLoadingTimeout();
    const spinnerVisible = (!serviceStatus && !timeoutReached) || isLoading;

    const getStatusBadgeConfig = (status: NmsServiceStatus) => {
        const { danger, dangerText, success, successText, lightShade, text } =
            theme.colors;

        switch (status) {
            case NmsServiceStatus.UP:
                return {
                    textColor: successText,
                    color: toSecondaryColor(success),
                    displayText: 'UP',
                    isNA: false,
                };
            case NmsServiceStatus.DOWN:
                return {
                    textColor: dangerText,
                    color: toSecondaryColor(danger),
                    displayText: fullText ? 'DOWN' : 'DN',
                    isNA: false,
                };
            default:
                return {
                    textColor: text,
                    color: lightShade,
                    displayText: 'NA',
                    isNA: true,
                };
        }
    };

    if (spinnerVisible) {
        return <EuiLoadingSpinner size={size as EuiLoadingSpinnerSize} />;
    }

    const {
        textColor,
        color: baseColor,
        displayText,
        isNA,
    } = getStatusBadgeConfig(serviceStatus);

    const badgeColor =
        !isNA && highlight
            ? getBlinkColor(baseColor, isDarkModeActive)
            : baseColor;

    const badge = (
        <WfoBadge
            textColor={textColor}
            color={badgeColor}
            size={size}
            style={fullText ? metricBadgeStyle : undefined}
        >
            {displayText}
        </WfoBadge>
    );

    if (label) {
        const tooltipContent = `${t(label)}: ${serviceStatus}`;
        return <EuiToolTip content={tooltipContent}>{badge}</EuiToolTip>;
    }
    return badge;
};
