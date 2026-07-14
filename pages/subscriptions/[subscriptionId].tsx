import React from 'react';

import {
    OrchestratorComponentOverride,
    WfoSubscriptionDetailPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ImsResourceType,
    IpamResourceType,
    getExternalLinksSectionConfig,
    imsRenderFunction,
    ipamRenderFunction,
    ripeDataRenderFunction,
    wavelengthRenderFunction,
} from '@/components';

// Page
const SubscriptionDetailPage = () => <WfoSubscriptionDetailPage />;
export default SubscriptionDetailPage;

// Overrides
export const subscriptionDetailOverrides: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides: {
            // IPAM - Address
            corelinkIpv4IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            corelinkIpv6IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            ipv4IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
            ipv6IpamId: ipamRenderFunction(IpamResourceType.ADDRESS),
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
            imsCorelinkTrunkId: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsCircuitId: imsRenderFunction(ImsResourceType.CIRCUIT),
            imsNodeId: imsRenderFunction(ImsResourceType.NODE),
            imsPortId: imsRenderFunction(ImsResourceType.PORT),
            imsPortId1: imsRenderFunction(ImsResourceType.PORT),
            imsPortId2: imsRenderFunction(ImsResourceType.PORT),
            imsAggregatePortId: imsRenderFunction(
                ImsResourceType.INTERNAL_PORT,
            ),

            // Prefix RT
            writeToRipeDb: ripeDataRenderFunction,

            // Corelink RT
            wavelength: wavelengthRenderFunction,
        },
        generalSectionConfigurationOverride: (
            defaultSections,
            subscriptionDetail,
        ) => {
            const [firstSection, ...otherSections] = defaultSections;

            const externalLinksSection =
                getExternalLinksSectionConfig(subscriptionDetail);

            return [
                firstSection,
                ...(externalLinksSection ? [externalLinksSection] : []),
                ...otherSections,
            ];
        },
    };
