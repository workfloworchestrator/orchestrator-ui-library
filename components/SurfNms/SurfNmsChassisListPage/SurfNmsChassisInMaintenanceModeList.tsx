import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiCallOut, EuiFlexGroup, EuiFlexItem, EuiSpacer } from '@elastic/eui';

import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { useGetChassisInMaintenanceModeQuery } from '@/rtk/endpoints/nmsChassis';

export const SurfNmsChassisInMaintenanceModeList = () => {
    const t = useTranslations('nms.chassis.maintenanceMode');

    const { data: chassisInMaintenanceMode } =
        useGetChassisInMaintenanceModeQuery();

    if (!chassisInMaintenanceMode || chassisInMaintenanceMode?.length === 0) {
        return <></>;
    }

    return (
        <>
            <EuiCallOut
                title={t('title', { count: chassisInMaintenanceMode.length })}
                color="warning"
                iconType="warning"
            >
                <EuiFlexGroup gutterSize="xs" direction="column">
                    {chassisInMaintenanceMode.map(
                        ({ subscriptionId, description, node }) => (
                            <EuiFlexItem grow={false} key={subscriptionId}>
                                <Link
                                    href={`${PATH_NMS_CHASSIS}/${node.nsoDeviceId}`}
                                >
                                    {description}
                                </Link>
                            </EuiFlexItem>
                        ),
                    )}
                </EuiFlexGroup>
            </EuiCallOut>
            <EuiSpacer size="m" />
        </>
    );
};
