import React, { FC, ReactNode } from 'react';

import { WfoPageUnauthorized } from '@orchestrator-ui/orchestrator-ui-components';

import { useSurfWirelessAccess } from './useSurfWirelessAccess';

export const SurfWirelessAccessGuard: FC<{ children: ReactNode }> = ({
    children,
}) => (useSurfWirelessAccess() ? <>{children}</> : <WfoPageUnauthorized />);
