import React from 'react';

import {
    OrchestratorComponentOverride,
    ValueOverrideFunction,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ImsResourceType, WfoImsData, WfoIpamData } from '@/components';

const ipamRenderFunction: ValueOverrideFunction = (data) => (
    <WfoIpamData data={data} />
);

const imsRenderFunction: (
    imsResourceType: ImsResourceType,
) => ValueOverrideFunction = (imsResourceType) => (data) => (
    <WfoImsData data={data} imsResourceType={imsResourceType} />
);

export const subscriptionDetail: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides: {
            // IPAM
            corelinkIpv4IpamId: ipamRenderFunction,
            corelinkIpv6IpamId: ipamRenderFunction,
            customerPtpIpv4IpamId: ipamRenderFunction,
            customerPtpIpv4PrimaryIpamId: ipamRenderFunction,
            customerPtpIpv4SecondaryIpamIds: ipamRenderFunction,
            customerPtpIpv6IpamId: ipamRenderFunction,
            customerPtpIpv6PrimaryIpamId: ipamRenderFunction,
            customerPtpIpv6SecondaryIpamIds: ipamRenderFunction,
            ipamPrefixId: ipamRenderFunction,
            ipv4IpamAddressId: ipamRenderFunction,
            ipv6IpamAddressId: ipamRenderFunction,
            nodeIpv4IpamId: ipamRenderFunction,
            nodeIpv6IpamId: ipamRenderFunction,
            ptpIpamId: ipamRenderFunction,
            ptpIpv4IpamId: ipamRenderFunction,
            ptpIpv6IpamId: ipamRenderFunction,

            // IMS
            imsCircuitId: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsNodeId: imsRenderFunction(ImsResourceType.NODE),
        },
    };
