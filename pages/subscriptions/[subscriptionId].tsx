import React from 'react';

import {
    OrchestratorComponentOverride,
    WfoSubscriptionDetailPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ImsResourceType,
    IpamResourceType,
    imsRenderFunction,
    ipamRenderFunction,
} from '@/components';
import { WfoExternalLinks } from '@/components/WfoSubscriptionDetail/WfoExternalLinks';

// Page
const SubscriptionDetailPage = () => <WfoSubscriptionDetailPage />;
export default SubscriptionDetailPage;

// Overrides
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
            imsCircuitId: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsNodeId: imsRenderFunction(ImsResourceType.NODE),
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
