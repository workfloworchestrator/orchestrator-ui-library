import React from 'react';

import {
    OrchestratorComponentOverride,
    ValueOverrideFunction,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ImsResourceType,
    IpamResourceType,
    WfoImsData,
    WfoIpamData,
} from '@/components';
import { WfoExternalLinks } from '@/components/WfoSubscriptionDetail/WfoExternalLinks';

const ipamRenderFunction: (
    ipamResourceType: IpamResourceType,
) => ValueOverrideFunction = (ipamResourceType) => (data) => (
    <WfoIpamData data={data} ipamResourceType={ipamResourceType} />
);

const imsRenderFunction: (
    imsResourceType: ImsResourceType,
) => ValueOverrideFunction = (imsResourceType) => (data) => (
    <WfoImsData data={data} imsResourceType={imsResourceType} />
);

export const subscriptionDetail: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides: {
            // IPAM - Address
            corelinkIpv4IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            corelinkIpv6IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            ipv4IpamAddressId: ipamRenderFunction(IpamResourceType.ADDRESS),
            ipv6IpamAddressId: ipamRenderFunction(IpamResourceType.ADDRESS),
            nodeIpv6IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            nodeIpv4IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),

            // IPAM - Prefix
            customerPtpIpv4IpamId: ipamRenderFunction(IpamResourceType.PREFIX),
            customerPtpIpv4PrimaryIpamId: ipamRenderFunction(
                IpamResourceType.PREFIX,
            ),
            customerPtpIpv4SecondaryIpamIds: ipamRenderFunction(
                IpamResourceType.PREFIX,
            ),
            customerPtpIpv6IpamId: ipamRenderFunction(IpamResourceType.PREFIX),
            customerPtpIpv6PrimaryIpamId: ipamRenderFunction(
                IpamResourceType.PREFIX,
            ),
            customerPtpIpv6SecondaryIpamIds: ipamRenderFunction(
                IpamResourceType.PREFIX,
            ),
            ipamPrefixId: ipamRenderFunction(IpamResourceType.PREFIX),
            ptpIpv4IpamId: ipamRenderFunction(IpamResourceType.PREFIX),
            ptpIpv6IpamId: ipamRenderFunction(IpamResourceType.PREFIX),

            // IMS
            imsCorelinkTrunk_id: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsCircuitId: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsNodeId: imsRenderFunction(ImsResourceType.NODE),
            ims_port_id_1: imsRenderFunction(ImsResourceType.PORT),
            ims_port_id_2: imsRenderFunction(ImsResourceType.PORT),
            ims_aggregate_port_id: imsRenderFunction(ImsResourceType.PORT),
        },
        generalSectionConfigurationOverride: (
            defaultSections,
            subscriptionDetail,
        ) => {
            const [firstSection, ...otherSections] = defaultSections;

            return [
                firstSection,
                {
                    id: 'externalLinks',
                    node: (
                        <WfoExternalLinks
                            subscriptionDetail={subscriptionDetail}
                        />
                    ),
                },
                ...otherSections,
            ];
        },
    };
