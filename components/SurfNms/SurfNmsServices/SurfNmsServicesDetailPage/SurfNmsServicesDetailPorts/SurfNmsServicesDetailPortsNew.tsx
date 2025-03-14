import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import {
    FlatStructure,
    NestedStructure,
    mapFlatStructureToNestedStructure,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';
import {
    NmsPort,
    NmsPortSubscription,
    NmsPortType,
    NmsService,
    NmsSp,
    useGetPortsForServiceNewQuery,
} from '@/rtk/endpoints/portsForService';

// - ESI
// - MSC
// - PortSubscription
// - Port
///// --- Beginning of Mock ---
// const mockResponseOld = `
// {
//     "data": {
//      "servicePortsList": {
//       "children": [
//        {
//         "connector": "LC/PC",
//         "fiberType": "multi-mode",
//         "interface": "10GBASE-SR",
//         "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
//         "owner": "test",
//         "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//         "physicalPort": "1/0/2",
//         "portMode": "TAGGED",
//         "title": "port title 1",
//         "vlanRange": null
//        },
//        {
//         "connector": "LC/PC",
//         "fiberType": "multi-mode",
//         "interface": "10GBASE-SR",
//         "nodeName": "AH001B-JNX-OKT-RG02-0A",
//         "owner": "test",
//         "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//         "physicalPort": "1/0/3",
//         "portMode": "TAGGED",
//         "title": "port title 2",
//         "vlanRange": null
//        },
//        {
//         "connector": "LC/PC",
//         "fiberType": "multi-mode",
//         "interface": "10GBASE-SR",
//         "nodeName": "AH001C-JNX-OKT-RG02-0A",
//         "owner": "test",
//         "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//         "physicalPort": "1/0/4",
//         "portMode": "TAGGED",
//         "title": "port title 3",
//         "vlanRange": null
//        },
//        {
//         "connector": "LC/PC",
//         "fiberType": "multi-mode",
//         "interface": "10GBASE-SR",
//         "nodeName": "AH001D-JNX-OKT-RG02-0A",
//         "owner": "test",
//         "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//         "physicalPort": "1/0/5",
//         "portMode": "TAGGED",
//         "title": "port title 4",
//         "vlanRange": null
//        }
//       ],
//       "service": {
//        "name": "KLM LP AH001A-LEDN005B 1 Gbit/s"
//       }
//      }
//     },
//     "extensions": {
//     "messages": []
//  }
// }
// `;

// Todo: this mock is not applicable anymore
// const mockResponse = `
// {
//   "data": {
//     "servicePortsList": {
//       "children": [
//         {
//           "id": 0,
//           "parent": null,
//           "type": "port-subscription",
//           "owner": "test",
//           "portMode": "TAGGED",
//           "vlanRange": null
//         },
//         {
//           "id": 1,
//           "parent": 0,
//           "type": "port",
//           "connector": "LC/PC",
//           "fiberType": "multi-mode",
//           "interface": "10GBASE-SR",
//           "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
//           "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//           "physicalPort": "1/0/2",
//           "title": "port title 1"
//         },
//         {
//           "id": 2,
//           "parent": 0,
//           "type": "port",
//           "connector": "LC/PC",
//           "fiberType": "multi-mode",
//           "interface": "10GBASE-SR",
//           "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
//           "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//           "physicalPort": "1/0/2",
//           "title": "port title 1"
//         },
//         {
//           "id": 3,
//           "parent": 0,
//           "type": "port",
//           "connector": "LC/PC",
//           "fiberType": "multi-mode",
//           "interface": "10GBASE-SR",
//           "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
//           "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
//           "physicalPort": "1/0/2",
//           "title": "port title 1"
//         }
//       ],
//       "service": {
//         "name": "KLM LP AH001A-LEDN005B 1 Gbit/s"
//       }
//     }
//   },
//   "extensions": {
//     "messages": []
//   }
// }
// `;

// const parsedMockResponse = JSON.parse(mockResponse).data
//     .servicePortsList as PortsForServicesResponse;
///// --- End of Mock ---

const mapSapToPortSubscription = (
    sap: FlatStructure<NmsSp>,
): NestedStructure<NmsPortSubscription, NmsPort> => ({
    parentId: sap.parentId,
    id: sap.id,
    type: 'port-subscription',
    owner: sap.owner,
    portMode: sap.portMode,
    vlanRange: sap.vlanRange,
    children: [
        {
            id: sap.id,
            parentId: sap.parentId,
            type: 'port',
            connector: sap.connector,
            fiberType: sap.fiberType,
            interface: sap.interface,
            nodeName: sap.nodeName,
            patch: sap.patch,
            physicalPort: sap.physicalPort,
            children: [],
        },
    ],
});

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
    // Todo: Mock call -- Remove before PR
    // const data = parsedMockResponse;
    // const isLoading = false;

    if (!data) {
        return <div>No data</div>;
    }

    const nestedData = mapFlatStructureToNestedStructure<NmsPortType>([
        {
            id: 0,
            parentId: null,
            type: 'SERVICE',
            description: data.description,
        },
        ...data.ports,
    ]);

    // There is always 1 item in the array, that is the "service" and is the root of the tree
    const nmsService = nestedData[0] as NestedStructure<
        NmsService,
        NmsPortType
    >;

    return (
        <>
            {isLoading && <WfoLoading />}
            {!isLoading && data && (
                <>
                    <EuiSpacer size="xl" />
                    <div css={portGroupStyle}>
                        {nmsService.children.map((child) => {
                            if (child.type === 'port-subscription') {
                                const children: NestedStructure<NmsPort>[] =
                                    child.children.filter(
                                        (c): c is NestedStructure<NmsPort> =>
                                            c.type === 'port',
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
                            }

                            if (child.type === 'SAP') {
                                const converted =
                                    mapSapToPortSubscription(child);
                                return (
                                    <SurfNmsPortSubscription
                                        key={child.id}
                                        portSubscriptionData={converted}
                                    />
                                );
                            }
                        })}
                    </div>
                </>
            )}
        </>
    );
};
