import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiToolTip } from '@elastic/eui';
import { useGetSubscriptionDetailQuery } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components';
import {
    getNodeDetailsFromSubscriptionDetail,
    useSurfRealTimePorts,
} from '@/components/SurfRealTime/utils';
import { useGetImsServiceByImsServiceIdQuery } from '@/rtk';
import { useStreamPortStatus } from '@/rtk/endpoints/gnmiWebsocket';
import { NmsServiceStatus } from '@/types';

interface SurfRealTimePortStatusProps {
    subscriptionId: string;
    size?: 'xs' | 's' | 'm' | 'relative';
}

export const SurfRealTimePortStatus: FC<SurfRealTimePortStatusProps> = ({
    subscriptionId,
    size = 'm',
}) => {
    const t = useTranslations('nms.chassis.detail.ports');

    const { data } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });

    const subscriptionDetail = data?.subscription;
    const nodeDetails =
        getNodeDetailsFromSubscriptionDetail(subscriptionDetail);
    const imsId = nodeDetails?.ImsCircuitId?.toString() || '';
    const nodeId = nodeDetails?.Node?.toString() || '';
    const { data: imsServiceData } = useGetImsServiceByImsServiceIdQuery(imsId);

    const ports = useSurfRealTimePorts({
        endpoints: imsServiceData?.endpoints,
    });

    const { data: portStatuses = [], isLoading } = useStreamPortStatus(
        ports,
        1,
        `${nodeId}`,
    );
    const statusesFetching = isLoading || ports.length <= 0;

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
