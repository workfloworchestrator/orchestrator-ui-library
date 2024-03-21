import React from 'react';

import { WfoSubscriptionDetailPage } from '@orchestrator-ui/orchestrator-ui-components';

import { WfoSubscriptionDetailFieldValueOverrides } from '@/components/WfoSubscriptionDetail';

const SubscriptionDetailPage = () => {
    return (
        <WfoSubscriptionDetailFieldValueOverrides>
            <WfoSubscriptionDetailPage />
        </WfoSubscriptionDetailFieldValueOverrides>
    );
};

export default SubscriptionDetailPage;
