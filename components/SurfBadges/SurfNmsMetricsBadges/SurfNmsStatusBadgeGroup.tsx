import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { getNmsMetricStyles } from '@/components';
import { NmsServiceStatus } from '@/types';

import { SurfNmsServiceStatusBadge } from './SurfNmsServiceStatusBadge';

type StatusBadgesProps = {
    adminStatus: NmsServiceStatus;
    operationalStatus: NmsServiceStatus;
    statusesLoading: boolean;
    fullText?: boolean;
};

type StatusBadgeWrapperProps = {
    fullText?: boolean;
    children: React.ReactNode;
};

const StatusBadgeWrapper: FC<StatusBadgeWrapperProps> = ({
    fullText = false,
    children,
}) => {
    const { metricBadgeContainerStyle } = getNmsMetricStyles();

    return (
        <span style={fullText ? metricBadgeContainerStyle : undefined}>
            {children}
        </span>
    );
};

export const SurfNmsStatusBadgeGroup: FC<StatusBadgesProps> = ({
    adminStatus,
    operationalStatus,
    statusesLoading,
    fullText = false,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    return (
        <>
            <StatusBadgeWrapper fullText={fullText}>
                <SurfNmsServiceStatusBadge
                    serviceStatus={adminStatus}
                    isLoading={
                        statusesLoading &&
                        adminStatus === NmsServiceStatus.NOT_AVAILABLE
                    }
                    label={t('adminStatus')}
                    fullText={fullText}
                />
            </StatusBadgeWrapper>
            <StatusBadgeWrapper fullText={fullText}>
                <SurfNmsServiceStatusBadge
                    serviceStatus={operationalStatus}
                    isLoading={
                        statusesLoading &&
                        operationalStatus === NmsServiceStatus.NOT_AVAILABLE
                    }
                    label={t('operationalStatus')}
                    fullText={fullText}
                />
            </StatusBadgeWrapper>
        </>
    );
};
