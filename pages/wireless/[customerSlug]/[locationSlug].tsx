import React from 'react';

import { SurfWirelessAccessGuard } from '@/components/SurfWireless/SurfWirelessAccessGuard';
import { SurfWirelessLocationDetailPage } from '@/components/SurfWireless/SurfWirelessLocationDetailPage';

export const WirelessLocationPage = () => (
    <SurfWirelessAccessGuard>
        <SurfWirelessLocationDetailPage />
    </SurfWirelessAccessGuard>
);

export default WirelessLocationPage;
