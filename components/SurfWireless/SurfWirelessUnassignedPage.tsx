import React, { useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer, EuiText } from '@elastic/eui';
import {
    WfoError,
    WfoLoading,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessArubaAccessPointsTab } from '@/components/SurfWireless/SurfWirelessArubaAccessPointsTab';
import { SurfWirelessFlushCacheButton } from '@/components/SurfWireless/SurfWirelessFlushCacheButton';
import { SurfWirelessPageLayout } from '@/components/SurfWireless/SurfWirelessPageLayout';
import { SurfWirelessSerialSearch } from '@/components/SurfWireless/SurfWirelessSerialSearch';
import { useWirelessCustomerFromSlug } from '@/components/SurfWireless/useWirelessCustomerFromSlug';
import { useGetWirelessUnassignedAccessPointsQuery } from '@/rtk/endpoints/wirelessUnassignedAccessPoints';

/**
 * The customer's Aruba APs that Aruba Central assigns to no site.
 *
 * Aruba drops the site of some offline APs, and a location page fetches per site, so these never
 * show up there; the Excel report matches them into a location by serial instead.
 */
export const SurfWirelessUnassignedPage = () => {
    const t = useTranslations('wireless.unassigned');
    const [serialQuery, setSerialQuery] = useState('');
    const { customer, isLoading: isLoadingCustomer } =
        useWirelessCustomerFromSlug();

    const { data, isLoading, isError } =
        useGetWirelessUnassignedAccessPointsQuery(
            { customerId: customer?.customerId ?? '' },
            { skip: !customer },
        );

    if (isLoadingCustomer || isLoading) {
        return <WfoLoading />;
    }

    if (!customer || isError || !data) {
        return <WfoError />;
    }

    return (
        <SurfWirelessPageLayout
            title={`${t('title')} - ${customer.fullname} (${customer.shortcode})`}
            actions={<SurfWirelessFlushCacheButton />}
        >
            <EuiText size="s" color="subdued">
                <p>{t('explanation')}</p>
            </EuiText>
            <EuiSpacer size="m" />
            <SurfWirelessSerialSearch
                value={serialQuery}
                onChange={setSerialQuery}
            />
            <SurfWirelessArubaAccessPointsTab
                accessPoints={data.accessPoints}
                serialQuery={serialQuery}
                notConsultedReason={data.notes.at(0) ?? t('notConsulted')}
            />
        </SurfWirelessPageLayout>
    );
};
