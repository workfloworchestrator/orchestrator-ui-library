import React, { FC } from 'react';

import {
    WfoJsonCodeBlock,
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortSubscription } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/NewPort/SurfNmsPortSubscription';
import {
    NestedStructure,
    mapFlatStructureToNestedStructure,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';
import {
    NmsPort,
    NmsPortSubscription,
    PortsForServicesResponse,
    ServicePortMetaData,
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

const mockResponse = `
{
  "data": {
    "servicePortsList": {
      "children": [
        {
          "id": 0,
          "parent": null,
          "type": "port-subscription",
          "owner": "test",
          "portMode": "TAGGED",
          "vlanRange": null
        },
        {
          "id": 1,
          "parent": 0,
          "type": "port",
          "connector": "LC/PC",
          "fiberType": "multi-mode",
          "interface": "10GBASE-SR",
          "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
          "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
          "physicalPort": "1/0/2",
          "title": "port title 1"
        },
        {
          "id": 2,
          "parent": 0,
          "type": "port",
          "connector": "LC/PC",
          "fiberType": "multi-mode",
          "interface": "10GBASE-SR",
          "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
          "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
          "physicalPort": "1/0/2",
          "title": "port title 1"
        },
        {
          "id": 3,
          "parent": 0,
          "type": "port",
          "connector": "LC/PC",
          "fiberType": "multi-mode",
          "interface": "10GBASE-SR",
          "nodeName": "LEDN005A-JNX-OKT-RG02-2A",
          "patch": "DDFODF_LEDN005B-JNX-OKT-RG02-2A_9873BFD8/39 ()",
          "physicalPort": "1/0/2",
          "title": "port title 1"
        }
      ],
      "service": {
        "name": "KLM LP AH001A-LEDN005B 1 Gbit/s"
      }
    }
  },
  "extensions": {
    "messages": []
  }
}
`;

const parsedMockResponse = JSON.parse(mockResponse).data
    .servicePortsList as PortsForServicesResponse;
///// --- End of Mock ---

export type SurfNmsChassisDetailPortsNewProps = {
    subscriptionId: string;
};

export const SurfNmsServicesDetailPortsNew: FC<
    SurfNmsChassisDetailPortsNewProps
> = ({ subscriptionId }) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );
    // Todo: this is the real call, below is the mock
    // const { data, isLoading } = useGetPortsForServiceNewQuery({
    //     subscriptionId,
    // });
    const data = parsedMockResponse;
    const isLoading = false;

    if (!data) {
        return <div>No data</div>;
    }

    // Name suggestions NestedStructure (id, parent, children)
    // The function basically converts (id, parent) => (children)
    // FlatStructure (id, parent) => NestedStructure (children)

    const result2: Array<
        (NmsPort | NmsPortSubscription) &
            NestedStructure<NmsPort | NmsPortSubscription>
    > = mapFlatStructureToNestedStructure(data.children);
    console.log('result2', result2);

    return (
        <>
            <h1>Ports from NMS-Parser:</h1>
            <div>Subscription ID: {subscriptionId}</div>
            {isLoading && <WfoLoading />}
            {!isLoading && data && (
                <>
                    <div css={portGroupStyle}>
                        {result2[0].type === 'port-subscription' && (
                            <SurfNmsPortSubscription
                                portSubscriptionData={result2[0]}
                            />
                        )}
                        {result2[0].type === 'port-subscription' && (
                            <SurfNmsPortSubscription
                                portSubscriptionData={result2[0]}
                            />
                        )}
                    </div>
                    <WfoJsonCodeBlock data={data as object} />
                </>
            )}
        </>
    );
};
