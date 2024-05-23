import React from 'react';

import { WfoNmsCustomersList } from '@/components/WfoNms/WfoNmsCustomersList';
import { WfoNmsPageLayout } from '@/components/WfoNms/WfoNmsPageLayout';

export const WfoNmsCustomersPage = () => {
    return (
        <WfoNmsPageLayout>
            <WfoNmsCustomersList />
        </WfoNmsPageLayout>
    );
};
