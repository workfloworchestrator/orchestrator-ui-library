import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiFlexGroup, EuiPageHeader, EuiSpacer } from '@elastic/eui';
import {
    WfoError,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    useGetCustomersWithSubscriptionCountQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassisDetailTab } from '@/types';

import { SurfNmsCustomerPortsListPage } from './SurfNmsCustomerPortsListPage';
import { SurfNmsCustomerServicesTab } from './SurfNmsCustomerServicesTab';

const customerDetailPageTabs: WfoFilterTab<NmsChassisDetailTab, string>[] = [
    {
        id: NmsChassisDetailTab.PORTS,
        translationKey: 'ports',
    },
    {
        id: NmsChassisDetailTab.SERVICES,
        translationKey: 'services',
    },
];

export const SurfNmsCustomerDetailPage = () => {
    const router = useRouter();
    const t = useTranslations('nms.customers.detail');
    const { customerAbbr } = router.query;
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );
    const { data, isLoading } = useGetCustomersWithSubscriptionCountQuery();
    const findCustomerByAbbr = (abbr: string) => {
        return data?.find((customer) => customer.shortcode === abbr);
    };
    const currentCustomer = findCustomerByAbbr(customerAbbr as string);
    const pageSubTitle = `${currentCustomer ? currentCustomer?.fullname : t('loadingCustomer')} (${customerAbbr})`;

    if (isLoading) {
        return <WfoLoading />;
    }

    if (!currentCustomer) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('customer')}</p>
            <p>{!isLoading && <h1>– {pageSubTitle}</h1>}</p>
        </EuiFlexGroup>
    );

    return (
        <>
            <EuiSpacer />
            <EuiPageHeader pageTitle={pageTitle} />
            <WfoFilterTabs
                tabs={customerDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            {activeTab === NmsChassisDetailTab.PORTS && (
                <SurfNmsCustomerPortsListPage
                    currentCustomer={currentCustomer}
                />
            )}
            {activeTab === NmsChassisDetailTab.SERVICES && (
                <SurfNmsCustomerServicesTab
                    customerShortcode={currentCustomer.shortcode}
                />
            )}
        </>
    );
};
