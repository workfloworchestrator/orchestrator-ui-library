import React, { FC } from 'react';

import { getFromNestedStructure } from '@/components';
import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import {
    SurfNmsServicesPortTab,
    SurfNmsServicesPortTabs,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsServicesPortTabs';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    AggspProductBlock,
    CustomerProductBlock,
    ImsProductBlock,
    MscProductBlock,
    NmsProductBlock,
    NodeProductBlock,
    PortProductBlock,
    ProductBlockType,
    SapProductBlock,
    SubscriptionProductBlock,
} from '@/rtk/endpoints/portsForService';

// AGGSP represents multiple ports as children
// By right these should be rendered as tabs in the UI
const getPortsFromAggsp = (
    aggsp: undefined | NestedStructure<NmsProductBlock>,
) => {
    const saps = aggsp?.children.filter(
        (aggspChild) => aggspChild.type === ProductBlockType.SAP,
    );

    const ports =
        saps?.flatMap((sap) => {
            const port = getFromNestedStructure<NmsProductBlock>(sap, 'type', [
                ProductBlockType.SUBSCRIPTION,
                ProductBlockType.PORT,
            ]) as undefined | NestedStructure<PortProductBlock>;
            return getPortData(port);
        }) ?? [];

    return (ports ?? []) as Array<
        undefined | NestedStructure<PortProductBlock>
    >;
};

// ProductBlock in this case can represent at this moment PORT, MSC, AGGSP
// These blocks have 1 child which is a SUBSCRIPTION
// This function tries to recursively get the port data
const getPortData = (
    productBlock: NestedStructure<NmsProductBlock, NmsProductBlock> | undefined,
): Array<undefined | NestedStructure<PortProductBlock>> => {
    switch (productBlock?.type) {
        case ProductBlockType.MSC: {
            const portProductBlock = getFromNestedStructure<NmsProductBlock>(
                productBlock,
                'type',
                [ProductBlockType.SUBSCRIPTION, ProductBlockType.PORT],
            ) as undefined | NestedStructure<PortProductBlock>;
            if (!portProductBlock) {
                const productBlockSubscription =
                    getFromNestedStructure<NmsProductBlock>(
                        productBlock,
                        'type',
                        [ProductBlockType.SUBSCRIPTION],
                    ) as
                        | undefined
                        | NestedStructure<
                              SubscriptionProductBlock,
                              NmsProductBlock
                          >;
                const productBlockSubscriptionChild =
                    productBlockSubscription?.children.find(
                        (pbs) =>
                            pbs.type !== ProductBlockType.CUSTOMER &&
                            pbs.type !== ProductBlockType.PRODUCT,
                    ) as
                        | undefined
                        | NestedStructure<
                              | PortProductBlock
                              | MscProductBlock
                              | AggspProductBlock,
                              NmsProductBlock
                          >;
                return getPortData(productBlockSubscriptionChild);
            }
            return [portProductBlock];
        }
        case ProductBlockType.AGGREGATED_SERVICE_PORT:
            return getPortsFromAggsp(productBlock);
        case ProductBlockType.PORT:
            return [
                productBlock as undefined | NestedStructure<PortProductBlock>,
            ];
        default:
            return [];
    }
};

export type SurfNmsPortSubscriptionsProps = {
    nestedStructureData: NestedStructure<SapProductBlock, NmsProductBlock>[];
};

export const SurfNmsPortSubscriptions: FC<SurfNmsPortSubscriptionsProps> = ({
    nestedStructureData,
}) => (
    <>
        {nestedStructureData.map((sapProductBlock) => {
            const subscriptionData:
                | undefined
                | NestedStructure<NmsProductBlock> = getFromNestedStructure(
                sapProductBlock,
                'type',
                [ProductBlockType.SUBSCRIPTION],
            ) as undefined | NestedStructure<SubscriptionProductBlock>;

            // Getting the child that represents the port, either PORT, MSC, AGGSP etc.
            const subscriptionChild = subscriptionData?.children.find(
                (subscriptionChild) =>
                    subscriptionChild.type !== ProductBlockType.CUSTOMER &&
                    subscriptionChild.type !== ProductBlockType.PRODUCT,
            ) as
                | undefined
                | NestedStructure<
                      PortProductBlock | MscProductBlock | AggspProductBlock,
                      NmsProductBlock
                  >;

            const customerData = getFromNestedStructure<NmsProductBlock>(
                sapProductBlock,
                'type',
                [ProductBlockType.SUBSCRIPTION, ProductBlockType.CUSTOMER],
            ) as undefined | NestedStructure<CustomerProductBlock>;

            const portData = getPortData(subscriptionChild);

            const ports: SurfNmsServicesPortTab[] = portData.map((port) => {
                const imsData = getFromNestedStructure<NmsProductBlock>(
                    port,
                    'type',
                    [ProductBlockType.IMS],
                ) as undefined | NestedStructure<ImsProductBlock>;

                const nodeData = getFromNestedStructure<NmsProductBlock>(
                    imsData,
                    'type',
                    [ProductBlockType.NODE],
                ) as undefined | NestedStructure<NodeProductBlock>;

                return {
                    id: imsData?.data.id ?? 0,
                    node: nodeData?.data.name ?? '',
                    interface: imsData?.data.ifaceType ?? '',
                    physicalPort: imsData?.data.port ?? '',
                    connector: imsData?.data.connectorType ?? '',
                    fiberType: imsData?.data.fiberType ?? '',
                    patch: imsData?.data.patchposition ?? '',
                };
            });

            return (
                <SurfNmsPortSubscription
                    portSubscriptionId={sapProductBlock.data.portSubscriptionId}
                    portMode={subscriptionChild?.data.portMode || ''}
                    abbreviation={customerData?.data.abbreviation || ''}
                    title={subscriptionChild?.data.title || ''}
                    vlanrange={sapProductBlock.data.vlanrange}
                >
                    <SurfNmsServicesPortTabs ports={ports} />
                </SurfNmsPortSubscription>
            );
        })}
    </>
);
