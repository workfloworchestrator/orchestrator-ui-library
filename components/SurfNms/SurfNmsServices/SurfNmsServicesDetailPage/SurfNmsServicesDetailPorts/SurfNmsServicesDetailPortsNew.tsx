import React, { FC } from 'react';

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    return (
        <>
            <h1>Ports from NMS-Parser:</h1>
            <div>Subscription ID: {subscriptionId}</div>
        </>
    );
};
