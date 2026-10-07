import React from 'react';

import { SurfWirelessAccessGuard } from '@/components/SurfWireless/SurfWirelessAccessGuard';
import { SurfWirelessCustomerDetailPage } from '@/components/SurfWireless/SurfWirelessCustomerDetailPage';

export const WirelessCustomerPage = () => (
    <SurfWirelessAccessGuard>
        <SurfWirelessCustomerDetailPage />
    </SurfWirelessAccessGuard>
);

export default WirelessCustomerPage;
