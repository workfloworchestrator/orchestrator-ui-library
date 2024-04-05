import React from 'react';

import { OrchestratorComponentOverride } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoIpamData } from '@/components';

export const subscriptionDetail: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides: {
            corelinkIpv4IpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            corelinkIpv6IpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv4IpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv4PrimaryIpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv4SecondaryIpamIds: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv6IpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv6PrimaryIpamId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            customerPtpIpv6SecondaryIpamIds: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            ipamPrefixId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            ipv4IpamAddressId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            ipv6IpamAddressId: (fieldValue) => (
                <WfoIpamData data={fieldValue} />
            ),
            nodeIpv4IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            nodeIpv6IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            ptpIpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            ptpIpv4IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            ptpIpv6IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
        },
    };
