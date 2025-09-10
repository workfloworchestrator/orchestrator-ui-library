import React, { FC, useEffect, useState } from 'react';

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
    const [latestAdmin, setLatestAdmin] = useState<NmsServiceStatus>(
        NmsServiceStatus.NOT_AVAILABLE,
    );
    const [latestOper, setLatestOper] = useState<NmsServiceStatus>(
        NmsServiceStatus.NOT_AVAILABLE,
    );

    const t = useTranslations('nms.chassis.detail.ports');

    useEffect(() => {
        if (adminStatus !== NmsServiceStatus.NOT_AVAILABLE) {
            setLatestAdmin(adminStatus);
        }
        if (operationalStatus !== NmsServiceStatus.NOT_AVAILABLE) {
            setLatestOper(operationalStatus);
        }
    }, [adminStatus, operationalStatus]);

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
            {renderBadge(latestAdmin, 'adminStatus')}
            {renderBadge(latestOper, 'operationalStatus')}
        </EuiFlexGroup>
    );
};
