import React, { FC } from 'react';

import { getNmsMetricStyles } from '@/components';
import { NmsServiceStatus } from '@/types';

import {
    StatusLabel,
    SurfNmsServiceStatusBadge,
} from './SurfNmsServiceStatusBadge';

interface StatusBadgesProps {
    adminStatus?: NmsServiceStatus;
    operationalStatus?: NmsServiceStatus;
    statusesLoading: boolean;
    fullText?: boolean;
    size?: 'xs' | 's' | 'm' | 'relative' | undefined;
}

export const SurfNmsStatusBadgeGroup: FC<StatusBadgesProps> = ({
    adminStatus,
    operationalStatus,
    statusesLoading,
    fullText = false,
    size = 'xs',
}) => {
    const { metricBadgeContainerStyle, metricBadgeSmallContainerStyle } =
        getNmsMetricStyles();
    const upperCaseAdminStatus = adminStatus?.toUpperCase() as NmsServiceStatus;
    const upperCaseOperationalStatus =
        operationalStatus?.toUpperCase() as NmsServiceStatus;
    const calculateIsLoading = (
        status: NmsServiceStatus,
        statusesLoading: boolean,
    ) => {
        return statusesLoading && status === NmsServiceStatus.NOT_AVAILABLE;
    };

    return (
        <>
            <span
                style={
                    fullText
                        ? metricBadgeContainerStyle
                        : metricBadgeSmallContainerStyle
                }
            >
                <SurfNmsServiceStatusBadge
                    serviceStatus={upperCaseAdminStatus}
                    isLoading={calculateIsLoading(
                        upperCaseAdminStatus,
                        statusesLoading,
                    )}
                    label={StatusLabel.AdminStatus}
                    fullText={fullText}
                    size={size}
                />
            </span>
            <span
                style={
                    fullText
                        ? metricBadgeContainerStyle
                        : metricBadgeSmallContainerStyle
                }
            >
                <SurfNmsServiceStatusBadge
                    serviceStatus={upperCaseOperationalStatus}
                    isLoading={calculateIsLoading(
                        upperCaseOperationalStatus,
                        statusesLoading,
                    )}
                    label={StatusLabel.OperationalStatus}
                    fullText={fullText}
                    size={size}
                />
            </span>
        </>
    );
};
