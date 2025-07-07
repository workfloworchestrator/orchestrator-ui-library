import React from 'react';

import { PydanticFormElementProps } from 'pydantic-forms';

import { SubscriptionSummaryDisplay } from '@orchestrator-ui/orchestrator-ui-components';

export const SubscriptionSummary = ({
    pydanticFormField,
}: PydanticFormElementProps) => {
    return (
        <div css={{ marginBottom: '2rem' }}>
            <SubscriptionSummaryDisplay
                subscriptionId={pydanticFormField.default}
            />
        </div>
    );
};
