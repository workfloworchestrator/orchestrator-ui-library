import React from 'react';

import {
    ValueOverrideConfiguration,
    ValueOverrideProvider,
    WfoSubscriptionDetailPage,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoIpamData } from '@/components/WfoSubscriptionDetail/WfoIpamData';

const SubscriptionDetailPage = () => {
    const valueOverrides: ValueOverrideConfiguration = {
        nodeIpv4IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
        nodeIpv6IpamId: (fieldValue) => <WfoIpamData data={fieldValue} />,
    };

    return (
        <ValueOverrideProvider valueOverrideConfiguration={valueOverrides}>
            <WfoSubscriptionDetailPage />
        </ValueOverrideProvider>
    );
};

export default SubscriptionDetailPage;
