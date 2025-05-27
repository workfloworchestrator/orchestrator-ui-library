import React, { FC } from 'react';

import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import {
    SurfNmsServicesPortTab,
    SurfNmsServicesPortTabs,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsServicesPortTabs';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    CustomerProductBlock,
    ImsProductBlock,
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
}) => {
    // T is the generic "NmsProductBlock"
    // U is the specified expected data type "SapProductBlock"
    // assumes first child matching the path ["SAP", "SUBSCRIPTION"]
    const getFromNestedStructure = <T,>(
        nestedStructure: NestedStructure<T>,
        typeProp: keyof NestedStructure<T>,
        path: string[],
    ): NestedStructure<T> | undefined => {
        // get children: nestedStructure.children
        const children = nestedStructure.children;

        // Array.find on "type" with first value of path[]
        const foundNestedObject = children.find((c) => c[typeProp] === path[0]);

        if (!foundNestedObject) {
            return undefined;
        }

        // if path length === 1 --> return getDataFunction(nestedStructure)
        if (path.length === 1) {
            return foundNestedObject;
        }

        const [currentPath, ...nextPaths] = path;

        return getFromNestedStructure<T>(
            foundNestedObject,
            typeProp,
            nextPaths,
        );
    };

    return (
        <>
            {nestedStructureData.map((d) => {
                const customerData = getFromNestedStructure<NmsProductBlock>(
                    d,
                    'type',
                    [ProductBlockType.SUBSCRIPTION, ProductBlockType.CUSTOMER],
                ) as undefined | NestedStructure<CustomerProductBlock>;

                const portData = getFromNestedStructure<NmsProductBlock>(
                    d,
                    'type',
                    [ProductBlockType.SUBSCRIPTION, ProductBlockType.PORT],
                ) as undefined | NestedStructure<PortProductBlock>;

                if (!customerData || !portData) {
                    return null;
                }

                const imsData = getFromNestedStructure<NmsProductBlock>(
                    portData,
                    'type',
                    [ProductBlockType.IMS],
                ) as undefined | NestedStructure<ImsProductBlock>;

                if (!imsData) {
                    return null;
                }

                const nodeData = getFromNestedStructure<NmsProductBlock>(
                    imsData,
                    'type',
                    [ProductBlockType.NODE],
                ) as undefined | NestedStructure<NodeProductBlock>;

                if (!nodeData) {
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
                        portSubscriptionId={d.data.portSubscriptionId}
                        portMode={portData?.data.portMode || ''}
                        abbreviation={customerData?.data.abbreviation || ''}
                        title={d.data.title}
                        vlanrange={d.data.vlanrange}
                    >
                        <SurfNmsServicesPortTabs ports={ports} />
                    </SurfNmsPortSubscription>
                );
            })}
        </>
    );
};
