import React, { FC } from 'react';

import { Customer } from '@orchestrator-ui/orchestrator-ui-components';

export interface SurfNmsCustomerServicesTabProps {
    currentCustomer?: Customer;
}

export const SurfNmsCustomerServicesTab: FC<
    SurfNmsCustomerServicesTabProps
> = ({ currentCustomer }) => {
    return <div>Current Customer: {currentCustomer?.fullname}</div>;
};
