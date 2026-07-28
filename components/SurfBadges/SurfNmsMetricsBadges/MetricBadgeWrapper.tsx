import React, { FC } from 'react';

import { WfoBadgeProps } from '@orchestrator-ui/orchestrator-ui-components';

import { getNmsMetricStyles } from './styles';

type MetricBadgeWrapperProps = {
    size?: WfoBadgeProps['size'];
    children: React.ReactNode;
};

export const MetricBadgeWrapper: FC<MetricBadgeWrapperProps> = ({
    size,
    children,
}) => {
    const { metricBadgeContainerStyle, metricBadgeMediumContainerStyle } =
        getNmsMetricStyles();

    return (
        <span
            style={
                size === 'm'
                    ? metricBadgeMediumContainerStyle
                    : metricBadgeContainerStyle
            }
        >
            {children}
        </span>
    );
};
