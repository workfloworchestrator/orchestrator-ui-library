import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiToolTip } from '@elastic/eui';

import { SurfNmsServiceStatusBadge } from '@/components';
import { useStreamPortStatus } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsServiceStatus } from '@/types';

interface SurfRealTimePortStatusProps {
    physicalPort: string;
    nodeId: string;
    size?: 'xs' | 's' | 'm' | 'relative';
}

export const SurfRealTimePortStatus: FC<SurfRealTimePortStatusProps> = ({
    physicalPort,
    nodeId,
    size = 'm',
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const { data: portStatuses = [], isLoading } = useStreamPortStatus(
        [physicalPort],
        1,
        nodeId,
    );
    const statusesFetching = isLoading;

    const latestStatuses = [...portStatuses].reverse();
    const latestAdminStatus =
        latestStatuses.find((status) => status.type === 'admin-status')
            ?.value ?? NmsServiceStatus.NOT_AVAILABLE;
    const latestOperStatus =
        latestStatuses.find((status) => status.type === 'oper-status')?.value ??
        NmsServiceStatus.NOT_AVAILABLE;

    return (
        <EuiFlexGroup css={{ flexGrow: 0 }} gutterSize="s">
            <EuiToolTip content={`${t('adminStatus')}: ${latestAdminStatus}`}>
                <SurfNmsServiceStatusBadge
                    isLoading={statusesFetching}
                    size={size}
                    serviceStatus={latestAdminStatus}
                />
            </EuiToolTip>
            <EuiToolTip
                content={`${t('operationalStatus')}: ${latestOperStatus}`}
            >
                <SurfNmsServiceStatusBadge
                    isLoading={statusesFetching}
                    size={size}
                    serviceStatus={latestOperStatus}
                />
            </EuiToolTip>
        </EuiFlexGroup>
    );
};
