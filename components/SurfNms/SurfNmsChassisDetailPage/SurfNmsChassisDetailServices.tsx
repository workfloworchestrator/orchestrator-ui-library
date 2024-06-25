import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import { WfoTableColumns } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoGroupedTable } from '@/components/WfoGroupedTable';

enum ServiceStatus {
    UP = 'UP',
    DOWN = 'DOWN',
}

// Todo incomplete
enum ServiceGroup {
    CORELINK = 'CORELINK',
    FW = 'FW',
    IPS = 'IPS',
    L2VPN = 'L2VPN',
}

type ChassisService = {
    serviceName: string;
    status: ServiceStatus;
};

const data: Record<ServiceGroup, ChassisService[]> = {
    CORELINK: [
        {
            serviceName: 'CoreLink01',
            status: ServiceStatus.UP,
        },
        {
            serviceName: 'CoreLink02',
            status: ServiceStatus.DOWN,
        },
    ],
    FW: [
        {
            serviceName: 'FW01',
            status: ServiceStatus.UP,
        },
        {
            serviceName: 'FW02',
            status: ServiceStatus.DOWN,
        },
    ],
    IPS: [],
    L2VPN: [],
};

const columns: WfoTableColumns<ChassisService> = {
    serviceName: {
        field: 'serviceName',
        name: 'Service Name',
    },
    status: {
        field: 'status',
        name: 'Status',
    },
};

export type SurfNmsChassisDetailServicesProps = {
    chassisId: string;
};

export const SurfNmsChassisDetailServices: FC<
    SurfNmsChassisDetailServicesProps
> = ({ chassisId }) => {
    return (
        <>
            <div>Debug - chassisId: {chassisId}</div>
            <EuiSpacer />
            <WfoGroupedTable data={data} columns={columns} />
        </>
    );
};
