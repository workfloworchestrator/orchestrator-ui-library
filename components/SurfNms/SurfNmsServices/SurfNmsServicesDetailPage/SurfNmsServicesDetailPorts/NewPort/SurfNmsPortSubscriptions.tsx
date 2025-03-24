import React, { FC } from 'react';

import { WfoJsonCodeBlock } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import { SurfPortSubscriptionWrapper } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfPortSubscriptionWrapper';
import {
    FlatStructure,
    NestedStructure,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import {
    NmsPort,
    NmsPortSubscription,
    NmsPortType,
} from '@/rtk/endpoints/portsForService';

const mapSapToPortSubscription = (
    sap: FlatStructure<NmsPort>,
): NestedStructure<NmsPortSubscription, NmsPort> => ({
    parentId: sap.parentId,
    id: sap.id,
    __typename: 'ParentType',
    owner: sap.owner,
    portMode: sap.portMode,
    vlanRange: sap.vlanRange,
    // might not be needed
    subscriptionId: '',
    description: '',
    children: [
        {
            id: sap.id,
            parentId: sap.parentId,
            __typename: 'PortType',
            connector: sap.connector,
            fiberType: sap.fiberType,
            interface: sap.interface,
            nodeName: sap.nodeName,
            patch: sap.patch,
            physicalPort: sap.physicalPort,
            children: [],
            /// might not be needed:
            owner: sap.owner,
            portMode: sap.portMode,
            vlanRange: sap.vlanRange,
            subscriptionId: '',
            title: '',
        },
    ],
});

export type SurfNmsPortSubscriptionsProps = {
    nestedStructureData: NestedStructure<NmsPortType, NmsPortType>[];
};

// nestedStructureData: NestedStructure<NmsPortType, NmsPortType>[]
export const SurfNmsPortSubscriptions: FC<SurfNmsPortSubscriptionsProps> = ({
    nestedStructureData,
}) => {
    return nestedStructureData.map((child) => {
        if (child.__typename === 'PortType') {
            // at this level can assume it is a port with its portssubscriptions data

            const converted = mapSapToPortSubscription(child);
            return (
                <SurfNmsPortSubscription
                    key={child.id}
                    portSubscriptionData={converted}
                />
            );
        }

        if (child.__typename === 'ParentType') {
            // all the children are of type parent -- this needs to be recursive
            // Instead of
            if (child.children.every((c) => c.__typename === 'ParentType')) {
                return (
                    <SurfPortSubscriptionWrapper title={child.description}>
                        <SurfNmsPortSubscriptions
                            nestedStructureData={child.children}
                        />
                    </SurfPortSubscriptionWrapper>
                );
            }

            // Todo: caution PortSubscriptions are gone after this
            const children: NestedStructure<NmsPort>[] = child.children.filter(
                (c): c is NestedStructure<NmsPort> =>
                    c.__typename === 'PortType',
            );

            return (
                <SurfNmsPortSubscription
                    key={child.id}
                    portSubscriptionData={{
                        ...child,
                        children,
                    }}
                />
            );

            // return (
            //     <div css={{ display: 'flex' }}>
            //         <h1>Parent Type:</h1>
            //         <WfoJsonCodeBlock data={child} />
            //     </div>
            // );
        }
    });
};
