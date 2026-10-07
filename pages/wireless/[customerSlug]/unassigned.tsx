import React from 'react';

import { SurfWirelessAccessGuard } from '@/components/SurfWireless/SurfWirelessAccessGuard';
import { SurfWirelessUnassignedPage } from '@/components/SurfWireless/SurfWirelessUnassignedPage';

export const WirelessUnassignedPage = () => (
    <SurfWirelessAccessGuard>
        <SurfWirelessUnassignedPage />
    </SurfWirelessAccessGuard>
);

export default WirelessUnassignedPage;
