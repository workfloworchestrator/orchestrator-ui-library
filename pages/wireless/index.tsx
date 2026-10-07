import React from 'react';

import { SurfWirelessAccessGuard } from '@/components/SurfWireless/SurfWirelessAccessGuard';
import { SurfWirelessCustomersPage } from '@/components/SurfWireless/SurfWirelessCustomersPage';

export const WirelessPage = () => (
    <SurfWirelessAccessGuard>
        <SurfWirelessCustomersPage />
    </SurfWirelessAccessGuard>
);

export default WirelessPage;
