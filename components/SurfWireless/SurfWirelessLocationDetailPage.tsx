import React, { useState } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiButton, EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    PATH_SUBSCRIPTIONS,
    WfoError,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    getFirstUuidPart,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfWirelessArubaAccessPointsTab } from '@/components/SurfWireless/SurfWirelessArubaAccessPointsTab';
import { SurfWirelessComparisonTab } from '@/components/SurfWireless/SurfWirelessComparisonTab';
import { SurfWirelessFlushCacheButton } from '@/components/SurfWireless/SurfWirelessFlushCacheButton';
import { SurfWirelessJiraAccessPointsTab } from '@/components/SurfWireless/SurfWirelessJiraAccessPointsTab';
import { SurfWirelessLocationHeader } from '@/components/SurfWireless/SurfWirelessLocationHeader';
import { SurfWirelessPageLayout } from '@/components/SurfWireless/SurfWirelessPageLayout';
import { SurfWirelessSerialSearch } from '@/components/SurfWireless/SurfWirelessSerialSearch';
import { useWirelessCustomerFromSlug } from '@/components/SurfWireless/useWirelessCustomerFromSlug';
import { useGetWirelessLocationQuery } from '@/rtk/endpoints/wirelessLocation';
import { useGetWirelessLocationsForCustomerQuery } from '@/rtk/endpoints/wirelessLocationsForCustomer';
import { WirelessLocationTab } from '@/types';

const locationDetailTabs: WfoFilterTab<WirelessLocationTab, string>[] = [
    { id: WirelessLocationTab.JIRA, translationKey: 'jira' },
    { id: WirelessLocationTab.ARUBA, translationKey: 'aruba' },
    { id: WirelessLocationTab.COMPARISON, translationKey: 'comparison' },
];

export const SurfWirelessLocationDetailPage = () => {
    const t = useTranslations('wireless.detail');
    const router = useRouter();
    const [subscriptionId] = useQueryParam('subscriptionId', StringParam);
    // Shared by both tabs: the same serial is usually looked up on the Jira and the Aruba side.
    const [serialQuery, setSerialQuery] = useState('');
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, WirelessLocationTab.JIRA),
    );

    const { customer, isLoading: isLoadingCustomer } =
        useWirelessCustomerFromSlug();
    // The customer's own locations, already cached from the page one level up. Checking the id
    // against them keeps /wireless/<customer>/... from showing another customer's location.
    const { data: customerLocations, isLoading: isLoadingLocations } =
        useGetWirelessLocationsForCustomerQuery(
            { customerId: customer?.customerId ?? '' },
            { skip: !customer },
        );
    const belongsToCustomer = !!customerLocations?.locations.some(
        (location) => location.subscriptionId === subscriptionId,
    );

    const { data, isLoading, isError } = useGetWirelessLocationQuery(
        { subscriptionId: String(subscriptionId) },
        { skip: !subscriptionId || !belongsToCustomer },
    );

    if (isLoadingCustomer || isLoadingLocations || isLoading) {
        return <WfoLoading />;
    }

    if (!subscriptionId || !belongsToCustomer || isError || !data) {
        return <WfoError />;
    }

    const title = data.jiraLocation?.name || data.description;
    const subscriptionPath = `${PATH_SUBSCRIPTIONS}/${data.subscriptionId}`;

    const subscriptionButton = (
        <EuiButton
            iconType="link"
            href={subscriptionPath}
            onClick={(event: React.MouseEvent) => {
                event.preventDefault();
                router.push(subscriptionPath);
            }}
        >
            {t('subscriptionButton', {
                subscriptionId: getFirstUuidPart(data.subscriptionId),
            })}
        </EuiButton>
    );

    return (
        <SurfWirelessPageLayout
            title={title}
            actions={
                <EuiFlexGroup gutterSize="s" responsive={false}>
                    {subscriptionButton}
                    <SurfWirelessFlushCacheButton />
                </EuiFlexGroup>
            }
        >
            <SurfWirelessLocationHeader location={data} />
            <EuiSpacer size="l" />
            <WfoFilterTabs
                tabs={locationDetailTabs}
                selectedTab={activeTab as WirelessLocationTab}
                translationNamespace="wireless.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            <EuiSpacer size="m" />
            <SurfWirelessSerialSearch
                value={serialQuery}
                onChange={setSerialQuery}
            />
            {activeTab === WirelessLocationTab.JIRA && (
                <SurfWirelessJiraAccessPointsTab
                    accessPoints={data.jiraAccessPoints}
                    serialQuery={serialQuery}
                />
            )}
            {activeTab === WirelessLocationTab.ARUBA && (
                <SurfWirelessArubaAccessPointsTab
                    accessPoints={data.arubaAccessPoints}
                    serialQuery={serialQuery}
                    // The backend already explains why it did not consult the controller; repeating
                    // the first note beats a generic "no data" the user cannot act on.
                    notConsultedReason={
                        data.notes.at(0) ?? t('aruba.notConsulted')
                    }
                />
            )}
            {activeTab === WirelessLocationTab.COMPARISON && (
                <SurfWirelessComparisonTab
                    comparison={data.comparison}
                    serialQuery={serialQuery}
                    notConsultedReason={
                        data.notes.at(0) ?? t('comparison.notConsulted')
                    }
                />
            )}
        </SurfWirelessPageLayout>
    );
};
