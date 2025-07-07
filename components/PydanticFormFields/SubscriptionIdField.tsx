import React from 'react';

import { PydanticFormControlledElementProps } from 'pydantic-forms';

import { SubscriptionSummaryDisplay } from '@orchestrator-ui/orchestrator-ui-components';

export const SubscriptionIdField = ({
    value,
}: PydanticFormControlledElementProps) => {
    return <SubscriptionSummaryDisplay subscriptionId={value} />;
};
