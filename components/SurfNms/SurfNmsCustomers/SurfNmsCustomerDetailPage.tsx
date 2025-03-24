import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    WfoContentHeader,
    WfoError,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    toOptionalArrayEntry,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useActiveCustomersQuery } from '@/rtk/endpoints/nmsCustomers';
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
    const { data, isLoading } = useActiveCustomersQuery();
    const findCustomerByAbbr = (abbr: string | undefined) => {
        return data?.find(
            (customer) =>
                customer.abbreviation.toUpperCase() === abbr?.toUpperCase(),
        );
    };
    const currentCustomer = findCustomerByAbbr(customerAbbr?.toString());
    const pageSubTitle = `${
        currentCustomer ? currentCustomer?.name : t('loadingCustomer')
    } (${currentCustomer?.abbreviation})`;

    if (isLoading) {
        return <WfoLoading />;
    }

    if (!currentCustomer) {
        return <WfoError />;
    }

    const pageTitleWitCustomerName = [
        t('customer'),
        ...toOptionalArrayEntry(pageSubTitle, !isLoading),
    ].join(' - ');

    return (
        <>
            <WfoContentHeader title={pageTitleWitCustomerName} />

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
                    customerShortcode={currentCustomer.abbreviation}
                />
            )}
        </>
    );
};
