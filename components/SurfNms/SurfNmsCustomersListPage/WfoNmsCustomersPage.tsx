import React from 'react';

import { WfoNmsCustomersList } from '@/components/SurfNms/SurfNmsCustomersListPage/WfoNmsCustomersList';
import { WfoNmsPageLayout } from '@/components/SurfNms/WfoNmsPageLayout';

export const WfoNmsCustomersPage = () => {
    return (
        <WfoNmsPageLayout>
            <WfoNmsCustomersList />
        </WfoNmsPageLayout>
    );
};
