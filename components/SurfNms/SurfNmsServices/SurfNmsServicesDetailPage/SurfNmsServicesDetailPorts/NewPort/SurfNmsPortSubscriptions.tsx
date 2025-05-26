import React, { FC } from 'react';

import { WfoJsonCodeBlock } from '@orchestrator-ui/orchestrator-ui-components';

import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    NmsProductBlock,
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
        path: ((
            nestedStructure: NestedStructure<T>[],
        ) => NestedStructure<T> | undefined)[],
        getDataFunction: (nestedStructure: NestedStructure<T>) => object,
    ) => {
        // get children: nestedStructure.children
        const children = nestedStructure.children;

        // Array.find on "type" with first value of path[]
        const foundNestedObject = path[0](children);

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
            nextPaths,
            getDataFunction,
        );
    };

    return (
        <>
            {nestedStructureData.map((d, index) => {
                const result = getFromNestedStructure<NmsProductBlock>(
                    d,
                    [
                        (nestedStructure) =>
                            nestedStructure.find(
                                (a) => a.type === 'SUBSCRIPTION',
                            ),
                        (nestedStructure) =>
                            nestedStructure.find((a) => a.type === 'PORT'),
                        (nestedStructure) =>
                            nestedStructure.find((a) => a.type === 'IMS'),
                    ],
                    (nestedStructure) => nestedStructure.data,
                );

                // Todo map above data to object shape below:
                // const portSubscriptionData = {
                //     // SAP.portSubscriptionId
                //     // SAP.title
                //     // SAP.vlanrange
                //     // SAP.SUBSCRIPTION.CUSTOMER.abbreviation
                //     // SAP.SUBSCRIPTION.PORT.portMode
                // };

                return (
                    <>
                        <div>SurfNmsPortSubscriptions {index}</div>
                        {/*<SurfNmsPortSubscription*/}
                        {/*    portSubscriptionData={portSubscriptionData}*/}
                        {/*/>*/}
                        <WfoJsonCodeBlock data={result || {}} />
                    </>
                );
            })}
        </>
    );

    // return nestedStructureData.map((child) => {
    //     if (child.__typename === 'PortType') {
    //         // at this level can assume it is a port with its portssubscriptions data
    //
    //         const converted = mapSapToPortSubscription(child);
    //         return (
    //             <SurfNmsPortSubscription
    //                 key={child.id}
    //                 portSubscriptionData={converted}
    //             />
    //         );
    //     }
    //
    //     if (child.__typename === 'ParentType') {
    //         // all the children are of type parent -- this needs to be recursive
    //         // Instead of
    //         if (child.children.every((c) => c.__typename === 'ParentType')) {
    //             return (
    //                 <SurfPortSubscriptionWrapper
    //                     key={child.id}
    //                     title={child.description}
    //                 >
    //                     <SurfNmsPortSubscriptions
    //                         nestedStructureData={child.children}
    //                     />
    //                 </SurfPortSubscriptionWrapper>
    //             );
    //         }
    //
    //         // Todo: caution PortSubscriptions are gone after this
    //         const children: NestedStructure<NmsPort>[] = child.children.filter(
    //             (c): c is NestedStructure<NmsPort> =>
    //                 c.__typename === 'PortType',
    //         );
    //
    //         return (
    //             <SurfNmsPortSubscription
    //                 key={child.id}
    //                 portSubscriptionData={{
    //                     ...child,
    //                     children,
    //                 }}
    //             />
    //         );
    //     }
    // });
};
