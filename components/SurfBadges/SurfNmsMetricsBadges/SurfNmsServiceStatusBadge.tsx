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

export type WfoNmsServiceStatusBadgeProps = {
    serviceStatus: NmsServiceStatus;
    size?: WfoBadgeProps['size'];
    isLoading?: boolean;
    label?: string;
    fullText?: boolean;
};

export const SurfNmsServiceStatusBadge: FC<WfoNmsServiceStatusBadgeProps> = ({
    serviceStatus,
    size,
    isLoading,
    label,
    fullText = false,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const { metricBadgeStyle } = getNmsMetricStyles();

    const getBadgeColorFromNmsServiceStatus = (status: NmsServiceStatus) => {
        const { danger, dangerText, success, successText, lightShade, text } =
            theme.colors;

        switch (status.toUpperCase()) {
            case NmsServiceStatus.UP:
                return (
                    <WfoBadge
                        textColor={successText}
                        color={toSecondaryColor(success)}
                        size={size}
                        style={fullText ? metricBadgeStyle : undefined}
                    >
                        {fullText ? 'UP' : 'UP'}
                    </WfoBadge>
                );
            case NmsServiceStatus.DOWN:
                return (
                    <WfoBadge
                        textColor={dangerText}
                        color={toSecondaryColor(danger)}
                        size={size}
                        style={fullText ? metricBadgeStyle : undefined}
                    >
                        {fullText ? 'DOWN' : 'DN'}
                    </WfoBadge>
                );
            case NmsServiceStatus.NOT_AVAILABLE:
            default:
                return (
                    <WfoBadge
                        textColor={text}
                        color={lightShade}
                        size={size}
                        style={fullText ? metricBadgeStyle : undefined}
                    >
                        NA
                    </WfoBadge>
                );
        }
    };

    const badge = isLoading ? (
        <EuiLoadingSpinner size={size as EuiLoadingSpinnerSize} />
    ) : (
        getBadgeColorFromNmsServiceStatus(serviceStatus)
    );

    if (label) {
        const tooltipContent = `${label}: ${serviceStatus}`;
        return <EuiToolTip content={tooltipContent}>{badge}</EuiToolTip>;
    }
    return badge;
};
