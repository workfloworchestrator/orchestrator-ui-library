import React, { FC } from 'react';

import { getFromNestedStructure } from '@/components';
import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import {
    SurfNmsServicesPortTab,
    SurfNmsServicesPortTabs,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsServicesPortTabs';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    CustomerProductBlock,
    ImsProductBlock,
    MscProductBlock,
    NmsProductBlock,
    NodeProductBlock,
    PortProductBlock,
    ProductBlockType,
    SapProductBlock,
} from '@/rtk/endpoints/portsForService';

export type SurfNmsPortSubscriptionsProps = {
    nestedStructureData: NestedStructure<SapProductBlock, NmsProductBlock>[];
};

export const SurfNmsPortSubscriptions: FC<SurfNmsPortSubscriptionsProps> = ({
    nestedStructureData,
}) => (
    <>
        {nestedStructureData.map((sapProductBlock) => {
            const mscData = getFromNestedStructure(sapProductBlock, 'type', [
                ProductBlockType.SUBSCRIPTION,
                ProductBlockType.MSC,
            ]) as undefined | NestedStructure<MscProductBlock>;

            const customerData = getFromNestedStructure<NmsProductBlock>(
                sapProductBlock,
                'type',
                [ProductBlockType.SUBSCRIPTION, ProductBlockType.CUSTOMER],
            ) as undefined | NestedStructure<CustomerProductBlock>;

            const portData = (
                mscData
                    ? getFromNestedStructure<NmsProductBlock>(mscData, 'type', [
                          ProductBlockType.SUBSCRIPTION,
                          ProductBlockType.PORT,
                      ])
                    : getFromNestedStructure<NmsProductBlock>(
                          sapProductBlock,
                          'type',
                          [
                              ProductBlockType.SUBSCRIPTION,
                              ProductBlockType.PORT,
                          ],
                      )
            ) as undefined | NestedStructure<PortProductBlock>;

            const imsData = getFromNestedStructure<NmsProductBlock>(
                portData,
                'type',
                [ProductBlockType.IMS],
            ) as undefined | NestedStructure<ImsProductBlock>;

            const nodeData = getFromNestedStructure<NmsProductBlock>(
                imsData,
                'type',
                [ProductBlockType.NODE],
            ) as undefined | NestedStructure<NodeProductBlock>;

            if (!customerData || !portData || !imsData || !nodeData) {
                return null;
            }

            const ports: SurfNmsServicesPortTab[] = [
                {
                    id: imsData.data.id,
                    node: nodeData.data.name,
                    interface: imsData.data.ifaceType,
                    physicalPort: imsData.data.port,
                    connector: imsData.data.connectorType,
                    fiberType: imsData.data.fiberType,
                    patch: imsData.data.patchposition,
                },
            ];

            return (
                <SurfNmsPortSubscription
                    portSubscriptionId={sapProductBlock.data.portSubscriptionId}
                    portMode={mscData ? '' : portData?.data.portMode || ''}
                    abbreviation={customerData?.data.abbreviation || ''}
                    title={mscData?.data.title ?? portData.data.title}
                    vlanrange={sapProductBlock.data.vlanrange}
                >
                    <SurfNmsServicesPortTabs ports={ports} />
                </SurfNmsPortSubscription>
            );
        })}
    </>
);
