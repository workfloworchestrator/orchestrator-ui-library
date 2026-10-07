import React, { FC } from 'react';

import { WfoCallOut } from '@orchestrator-ui/orchestrator-ui-components';

export type SurfWirelessNotConsultedProps = {
    title: string;
    children?: React.ReactNode;
};

/**
 * Stands in for a table when the backend returned null rather than an empty list.
 *
 * A location whose Jira lookup failed, or that runs on a vendor with no controller integration,
 * has no inventory on that side -- which is not the same as an inventory holding nothing. An empty
 * table here would read as "this location has no access points".
 */
export const SurfWirelessNotConsulted: FC<SurfWirelessNotConsultedProps> = ({
    title,
    children,
}) => (
    <WfoCallOut title={title} color="primary" iconType="iInCircle">
        {children}
    </WfoCallOut>
);
