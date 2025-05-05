import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';

import { SurfNmsServiceStatusBadge } from '@/components';
import { NmsServiceStatus } from '@/types';

type PortStatusBadgesProps = {
    adminStatus: NmsServiceStatus;
    operationalStatus: NmsServiceStatus;
    statusesLoading: boolean;
};

export const SurfNmsPortStatusBadges: FC<PortStatusBadgesProps> = ({
    adminStatus,
    operationalStatus,
    statusesLoading,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const renderBadge = (status: NmsServiceStatus, label: string) =>
        statusesLoading && status === NmsServiceStatus.NOT_AVAILABLE ? (
            <EuiLoadingSpinner />
        ) : (
            <EuiToolTip content={`${t(label)}: ${status}`}>
                <SurfNmsServiceStatusBadge serviceStatus={status} />
            </EuiToolTip>
        );

    return (
        <EuiFlexGroup gutterSize="xs">
            {renderBadge(adminStatus, 'adminStatus')}
            {renderBadge(operationalStatus, 'operationalStatus')}
        </EuiFlexGroup>
    );
};
