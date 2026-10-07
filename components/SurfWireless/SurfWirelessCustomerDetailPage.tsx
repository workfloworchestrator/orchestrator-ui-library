import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiButton, EuiEmptyPrompt, EuiFlexGroup } from '@elastic/eui';
import {
    WfoError,
    WfoLoading,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessFlushCacheButton } from '@/components/SurfWireless/SurfWirelessFlushCacheButton';
import { SurfWirelessLocationsList } from '@/components/SurfWireless/SurfWirelessLocationsList';
import { SurfWirelessPageLayout } from '@/components/SurfWireless/SurfWirelessPageLayout';
import { useWirelessCustomerFromSlug } from '@/components/SurfWireless/useWirelessCustomerFromSlug';
import { PATH_WIRELESS } from '@/constants-surf';
import { useGetWirelessLocationsForCustomerQuery } from '@/rtk/endpoints/wirelessLocationsForCustomer';
import { getWirelessUnassignedPath } from '@/utils';

export const SurfWirelessCustomerDetailPage = () => {
    const t = useTranslations('wireless');
    const router = useRouter();
    const { customer, isLoading: isLoadingCustomer } =
        useWirelessCustomerFromSlug();

    const { data, isFetching, isError } =
        useGetWirelessLocationsForCustomerQuery(
            { customerId: customer?.customerId ?? '' },
            { skip: !customer },
        );

    if (isLoadingCustomer || isFetching) {
        return <WfoLoading />;
    }

    // Only reachable by typing a URL: the picker lists customers with a SURFwireless subscription,
    // so this is a wrong address rather than a failure, and the way out is back to that list.
    if (!customer) {
        return (
            <EuiEmptyPrompt
                iconType="search"
                title={<h2>{t('customers.notFoundTitle')}</h2>}
                body={t('customers.notFoundBody', {
                    customerSlug: String(router.query.customerSlug ?? ''),
                })}
                actions={
                    <EuiButton
                        href={PATH_WIRELESS}
                        onClick={(event: React.MouseEvent) => {
                            event.preventDefault();
                            router.push(PATH_WIRELESS);
                        }}
                    >
                        {t('customers.backToCustomers')}
                    </EuiButton>
                }
            />
        );
    }

    if (isError || !data) {
        return <WfoError />;
    }

    const unassignedPath = getWirelessUnassignedPath(customer.shortcode);

    return (
        <SurfWirelessPageLayout
            title={`${t('title')} - ${customer.fullname} (${customer.shortcode})`}
            actions={
                <EuiFlexGroup gutterSize="s" responsive={false}>
                    <EuiButton
                        iconType="questionInCircle"
                        href={unassignedPath}
                        onClick={(event: React.MouseEvent) => {
                            event.preventDefault();
                            router.push(unassignedPath);
                        }}
                    >
                        {t('unassigned.link')}
                    </EuiButton>
                    <SurfWirelessFlushCacheButton />
                </EuiFlexGroup>
            }
        >
            <SurfWirelessLocationsList
                customerShortcode={customer.shortcode}
                locations={data.locations}
            />
        </SurfWirelessPageLayout>
    );
};
