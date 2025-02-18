import React, { FC } from 'react';

import {
    WfoJsonCodeBlock,
    WfoLoading,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useGetPortsForServiceNewQuery } from '@/rtk/endpoints/portsForService';

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    const { data, isLoading } = useGetPortsForServiceNewQuery({
        subscriptionId,
    });

    return (
        <>
            <h1>Ports from NMS-Parser:</h1>
            <div>Subscription ID: {subscriptionId}</div>
            {isLoading && <WfoLoading />}
            {!isLoading && data && <WfoJsonCodeBlock data={data as object} />}
        </>
    );
};
