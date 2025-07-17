import React from 'react';

import { PydanticFormElementProps } from 'pydantic-forms';

import { SubscriptionSummaryDisplay } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfSubscriptionSummary = ({
    pydanticFormField,
}: PydanticFormElementProps) => {
    return (
        <div data-testid={pydanticFormField.id} css={{ marginBottom: '2rem' }}>
            <SubscriptionSummaryDisplay
                subscriptionId={pydanticFormField.default}
            />
        </div>
    );
};
