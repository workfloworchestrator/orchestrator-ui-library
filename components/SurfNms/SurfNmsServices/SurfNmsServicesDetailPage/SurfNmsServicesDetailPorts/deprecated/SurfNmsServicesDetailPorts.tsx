import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServicesPortGroup,
    flattenESIs,
    getEsis,
    getSaps,
    mapProductBlockInstanceValuesToNmsProductBlocks,
} from '@/components';
import { useGetPortsForServiceQuery } from '@/rtk/endpoints/portsForService';

import { getSurfNmsServicesPortStyles } from '../styles';

export type SurfNmsChassisDetailPortsProps = {
    subscriptionId: string;
};

// Todo: deprecated, replaced with SurfNmsServicesDetailPortsNew
export const SurfNmsServicesDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    subscriptionId,
}) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );
    const { data } = useGetPortsForServiceQuery({
        subscriptionId,
    });

    if (!data) {
        return <WfoLoading />;
    }

    const nmsProductBlocks = mapProductBlockInstanceValuesToNmsProductBlocks(
        data.subscription.productBlockInstances,
    );

    const esis = getEsis(nmsProductBlocks);
    const saps = getSaps(nmsProductBlocks);
    const flattenedEsis = flattenESIs(esis);
    const serviceProductBlocks = [...flattenedEsis, ...saps].sort(
        (portGroupA, portGroupB) => {
            return portGroupB.children.length - portGroupA.children.length;
        },
    );

    // example in NMS parser:
    // http://localhost:3001/nms/services/4c1ca431-d617-4b18-a71c-9f1618147f4a
    //
    // Example with complex output:
    // http://localhost:3001/nms/services/78ed72ce-26f0-401c-a402-dc32785e8e9c
    // console.log({ esis, saps, flattenedEsis, serviceProductBlocks, data });

    return (
        <>
            <EuiSpacer />
            <div css={portGroupStyle}>
                {serviceProductBlocks.map((row) => (
                    <SurfNmsServicesPortGroup key={row.id} productBlock={row} />
                ))}
            </div>
        </>
    );
};
