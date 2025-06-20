import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useGetPortsForServiceNewQuery } from '@/rtk/endpoints/portsForService';
import {
    LrssProductBlock,
    NmsProductBlock,
    ProductBlockType,
    SubscriptionProductBlock,
} from '@/types';

import { SurfNmsPortGroup } from './NewPort/SurfNmsPortGroup';
import { SurfNmsPortSubscriptions } from './NewPort/SurfNmsPortSubscriptions';
import {
    NestedNmsProductBlock,
    getSapsFromSubscription,
} from './getSapsFromSubscription';
import { mapFlatStructureToNestedStructure } from './mapFlatStructureToNestedStructure';
import { getSurfNmsServicesPortStyles } from './styles';

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );

    const { data, isLoading } = useGetPortsForServiceNewQuery({
        subscriptionId,
    });

    if (!data) {
        return <div>No data</div>;
    }

    const nestedData = mapFlatStructureToNestedStructure<
        NmsProductBlock & {
            tags: string[];
        }
    >(data);

    // By convention nestedData[0] is the root of the tree and there is only ONE
    const rootSubscription = nestedData.filter(
        (d): d is NestedNmsProductBlock<SubscriptionProductBlock> =>
            d.type === ProductBlockType.SUBSCRIPTION,
    );
    if (rootSubscription.length === 0 || rootSubscription.length > 1) {
        console.error(
            `Unexpected data returned from backend. Expected 1 result, but received ${rootSubscription.length} results.`,
        );
    }

    // As of now, children are either VcProductBlock or LrssProductBlock
    // This might change in the future when adding support for more productBlockTypes
    const lrss = rootSubscription[0].children.filter(
        (d): d is NestedNmsProductBlock<LrssProductBlock> =>
            d.type === ProductBlockType.LRSS,
    );

    const saps =
        lrss.length > 0
            ? getSapsFromSubscription(lrss[0])
            : getSapsFromSubscription(rootSubscription[0]);

    return (
        <>
            <EuiSpacer size="m" />
            {/* Todo: fix magic values and move to styles file */}
            <div
                css={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 10,
                }}
            >
                {isLoading && <WfoLoading />}
                {!isLoading && data && (
                    <>
                        {saps.length === 1 && (
                            <div css={portGroupStyle}>
                                <SurfNmsPortSubscriptions
                                    nestedStructureData={saps[0]}
                                />
                            </div>
                        )}

                        {saps.length > 1 && (
                            <>
                                {saps.map((sap, index) => (
                                    <SurfNmsPortGroup title={`VC ${index + 1}`}>
                                        {/* Todo: fix magic values and move to styles file */}
                                        <div
                                            css={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: 10,
                                            }}
                                        >
                                            <SurfNmsPortSubscriptions
                                                nestedStructureData={sap}
                                            />
                                        </div>
                                    </SurfNmsPortGroup>
                                ))}
                            </>
                        )}
                    </>
                )}
            </div>
        </>
    );
};
