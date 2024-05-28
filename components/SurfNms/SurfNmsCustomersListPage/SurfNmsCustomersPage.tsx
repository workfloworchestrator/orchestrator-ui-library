import React from 'react';

import { SurfNmsCustomersList } from '@/components/SurfNms/SurfNmsCustomersListPage/SurfNmsCustomersList';
import { SurfNmsPageLayout } from '@/components/SurfNms/SurfNmsPageLayout';

export const SurfNmsCustomersPage = () => {
    return (
        <SurfNmsPageLayout>
            <SurfNmsCustomersList />
        </SurfNmsPageLayout>
    );
};
