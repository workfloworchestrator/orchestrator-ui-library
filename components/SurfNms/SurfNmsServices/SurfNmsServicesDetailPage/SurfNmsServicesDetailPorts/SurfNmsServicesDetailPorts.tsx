import React, { FC } from 'react';

import { EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import { WfoLoading } from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServicePortGroup,
    flattenESIs,
    getEsis,
    getSaps,
    makeProductBlockGrid,
    mapProductBlockInstanceValuesToNmsProductBlocks,
} from '@/components';
import { useGetPortsForServiceQuery } from '@/rtk/endpoints/portsForService';

export type SurfNmsChassisDetailPortsProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPorts: FC<SurfNmsChassisDetailPortsProps> = ({
    subscriptionId,
}) => {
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
    const serviceProductBlocks = [...flattenedEsis, ...saps];
    const gridRows = makeProductBlockGrid(serviceProductBlocks);

    return (
        <>
            <EuiSpacer />
            {gridRows.map((row, index) => (
                <>
                    <EuiFlexGroup key={index}>
                        {row.map((productBlock) => (
                            <SurfNmsServicePortGroup
                                key={productBlock.id}
                                productBlock={productBlock}
                            />
                        ))}
                    </EuiFlexGroup>
                    <EuiSpacer />
                </>
            ))}
        </>
    );
};
