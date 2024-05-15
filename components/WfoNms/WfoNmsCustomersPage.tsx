import React from 'react';

import { EuiTitle } from '@elastic/eui';

import { WfoNmsPageLayout } from '@/components/WfoNms/WfoNmsPageLayout';

export const WfoNmsCustomersPage = () => {
    return (
        <WfoNmsPageLayout>
            <EuiTitle>
                <h1>Customers page</h1>
            </EuiTitle>
        </WfoNmsPageLayout>
    );
};
