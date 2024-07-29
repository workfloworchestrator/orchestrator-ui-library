import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiPageHeader } from '@elastic/eui';
import {
    WfoError,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    useGetCustomersWithSubscriptionCountQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsCustomerPortsListPage } from '@/components/SurfNms/SurfNmsCustomers/SurfNmsCustomerPortsListPage';
import { SurfNmsCustomerServicesTab } from '@/components/SurfNms/SurfNmsCustomers/SurfNmsCustomerServicesTab';
import { NmsChassisDetailTab } from '@/types';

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
    const pageTitle = `${currentCustomer ? currentCustomer?.fullname : t('loadingCustomer')} (${customerAbbr})`;

    if (isLoading) {
        return <WfoLoading />;
    }

    if (!currentCustomer) {
        return <WfoError />;
    }

    return (
        <>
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
