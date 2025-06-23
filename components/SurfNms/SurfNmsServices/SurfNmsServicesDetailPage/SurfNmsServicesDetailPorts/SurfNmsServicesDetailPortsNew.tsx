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
    ProductTag,
    SubscriptionProductBlock,
} from '@/types';

import { SurfNmsPortGroup } from './NewPort/SurfNmsPortGroup';
import { SurfNmsPortSubscriptions } from './NewPort/SurfNmsPortSubscriptions';
import { getProductFromSubscription } from './getProductFromSubscription';
import {
    NestedNmsProductBlock,
    getSapGroupsFromSubscription,
} from './getSapGroupsFromSubscription';
import { mapFlatStructureToNestedStructure } from './mapFlatStructureToNestedStructure';
import { getSurfNmsServicesPortStyles } from './styles';

export const supportedProductTags: string[] = [
    ProductTag.LP,
    ProductTag.LR,
    ProductTag.L2VPN,
    ProductTag.L3VPN,
    ProductTag.IPS,
    ProductTag.IPBGP,
];

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    const { portGroupStyle, portContentStyle } = useWithOrchestratorTheme(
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

    const product = getProductFromSubscription(rootSubscription[0]);
    const tag = product?.data.tag;
    const isSupportedProduct = tag && supportedProductTags.includes(tag);

    // Todo: translations
    if (!isSupportedProduct) {
        return <div>This product is not supported</div>;
    }

    // As of now, children are either VcProductBlock or LrssProductBlock
    // This might change in the future when adding support for more productBlockTypes
    const lrss = rootSubscription[0].children.filter(
        (d): d is NestedNmsProductBlock<LrssProductBlock> =>
            d.type === ProductBlockType.LRSS,
    );

    const sapGroups =
        lrss.length > 0
            ? getSapGroupsFromSubscription(lrss[0])
            : getSapGroupsFromSubscription(rootSubscription[0]);

    if (!data) {
        return null;
    }

    return (
        <>
            <EuiSpacer size="m" />

            {isLoading ? (
                <WfoLoading />
            ) : (
                <div css={portGroupStyle}>
                    {/* When there is only one SAP-Group, it will be rendered directly without a group name.
                        For example: a Light Path will just show 2 ports.
                    */}
                    {sapGroups.length === 1 && (
                        <SurfNmsPortSubscriptions
                            nestedStructureData={sapGroups[0]}
                        />
                    )}

                    {/* When there are multiple SAP-Groups, they will each be placed in a container with a title.
                        For example: a Redundant Light Path will show 2 groups with 2 ports each.
                    */}
                    {sapGroups.length > 1 &&
                        sapGroups.map((sapGroup, index) => (
                            <SurfNmsPortGroup
                                css={{
                                    gridColumnStart: `span ${sapGroup.length}`,
                                }}
                                title={`VC ${index + 1}`}
                            >
                                <div css={portContentStyle}>
                                    <SurfNmsPortSubscriptions
                                        nestedStructureData={sapGroup}
                                    />
                                </div>
                            </SurfNmsPortGroup>
                        ))}
                </div>
            )}
        </>
    );
};
