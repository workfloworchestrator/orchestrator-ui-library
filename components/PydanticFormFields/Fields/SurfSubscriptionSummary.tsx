import React from 'react';

import { PydanticFormElementProps } from 'pydantic-forms';

import {
    WfoLoading,
    WfoSubscriptionDetailSection,
} from '@orchestrator-ui/orchestrator-ui-components';
import { useGetSubscriptionDetailQuery } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfSubscriptionSummary = ({
    pydanticFormField,
}: PydanticFormElementProps) => {
    const { data } = useGetSubscriptionDetailQuery({
        subscriptionId: pydanticFormField.default,
    });
    const subscriptionDetail = data?.subscription;

    if (!subscriptionDetail) {
        return <WfoLoading />;
    }

    return (
        <div data-testid={pydanticFormField.id} css={{ marginBottom: '2rem' }}>
            return (
            <WfoSubscriptionDetailSection
                subscriptionDetail={subscriptionDetail}
            />
            );
        </div>
    );
};
