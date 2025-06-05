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

const getPortData = (
    subscriptionChild:
        | NestedStructure<NmsProductBlock, NmsProductBlock>
        | undefined,
): Array<undefined | NestedStructure<PortProductBlock>> => {
    switch (subscriptionChild?.type) {
        case ProductBlockType.MSC:
            return [
                getFromNestedStructure<NmsProductBlock>(
                    subscriptionChild,
                    'type',
                    [ProductBlockType.SUBSCRIPTION, ProductBlockType.PORT],
                ) as undefined | NestedStructure<PortProductBlock>,
            ];
        case ProductBlockType.AGGREGATED_SERVICE_PORT:
            return getPortsFromAggsp(subscriptionChild);
        case ProductBlockType.PORT:
            return [
                subscriptionChild as
                    | undefined
                    | NestedStructure<PortProductBlock>,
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

                if (!port || !imsData || !nodeData) {
                    return {} as SurfNmsServicesPortTab; // Todo: fix this cast
                }

                return {
                    id: imsData.data.id,
                    node: nodeData.data.name,
                    interface: imsData.data.ifaceType,
                    physicalPort: imsData.data.port,
                    connector: imsData.data.connectorType,
                    fiberType: imsData.data.fiberType,
                    patch: imsData.data.patchposition,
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
