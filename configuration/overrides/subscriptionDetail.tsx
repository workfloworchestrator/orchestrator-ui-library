import React from 'react';

import { OrchestratorComponentOverride } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoIpamData } from '@/components';

export const subscriptionDetail: OrchestratorComponentOverride['subscriptionDetail'] =
    {
        valueOverrides: {
            nodeIpv4IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
            nodeIpv6IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
        },
    };
