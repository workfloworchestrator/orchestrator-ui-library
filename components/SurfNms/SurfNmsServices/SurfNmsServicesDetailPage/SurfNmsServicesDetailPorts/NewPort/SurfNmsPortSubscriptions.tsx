import React, { FC } from 'react';

import { WfoJsonCodeBlock } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    CustomerProductBlock,
    NmsProductBlock,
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
        getDataFunction: (nestedStructure: NestedStructure<T>) => object,
    ) => {
        // get children: nestedStructure.children
        const children = nestedStructure.children;

        // Array.find on "type" with first value of path[]
        const foundNestedObject = children.find((c) => c[typeProp] === path[0]);

        if (!foundNestedObject) {
            return undefined;
        }

        // if path length === 1 --> return getDataFunction(nestedStructure)
        if (path.length === 1) {
            return getDataFunction(foundNestedObject);
        }

        const [currentPath, ...nextPaths] = path;

        return getFromNestedStructure<T>(
            foundNestedObject,
            typeProp,
            nextPaths,
            getDataFunction,
        );
    };

    return (
        <>
            {nestedStructureData.map((d) => {
                const customerData = getFromNestedStructure<NmsProductBlock>(
                    d,
                    'type',
                    [ProductBlockType.SUBSCRIPTION, ProductBlockType.CUSTOMER],
                    (nestedStructure) => nestedStructure.data,
                ) as undefined | CustomerProductBlock['data'];

                const portData = getFromNestedStructure<NmsProductBlock>(
                    d,
                    'type',
                    [ProductBlockType.SUBSCRIPTION, ProductBlockType.PORT],
                    (nestedStructure) => nestedStructure.data,
                ) as undefined | PortProductBlock['data'];

                return (
                    <SurfNmsPortSubscription
                        portSubscriptionId={d.data.portSubscriptionId}
                        portMode={portData?.portMode || ''}
                        abbreviation={customerData?.abbreviation || ''}
                        title={d.data.title}
                        vlanrange={d.data.vlanrange}
                    >
                        <WfoJsonCodeBlock data={{ todo: true }} />
                    </SurfNmsPortSubscription>
                );
            })}
        </>
    );
};
