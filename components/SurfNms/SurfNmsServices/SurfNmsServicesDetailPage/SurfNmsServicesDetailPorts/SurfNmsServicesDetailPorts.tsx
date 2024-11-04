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

import { getSurfNmsServicesPortStyles } from './styles';

export type SurfNmsChassisDetailPortsProps = {
    subscriptionId: string;
};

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
