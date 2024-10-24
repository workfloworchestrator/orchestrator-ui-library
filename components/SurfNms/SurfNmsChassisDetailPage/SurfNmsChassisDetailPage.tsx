import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiFlexGroup, EuiPageHeader } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    WfoContentHeader,
    WfoError,
    WfoErrorWithMessage,
    WfoFilterTab,
    groupData,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    WfoFilterTabs,
    WfoSubscriptionActions,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsChassisDetailPorts } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailPorts';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import {
    PortsForChassisQueryVariables,
    useGetPortsForChassisQuery,
    useGetRelatedSubscriptionsForChassisQuery,
} from '@/rtk';
import { useGetChassisDetailQuery } from '@/rtk/endpoints/chassisDetail';
import { NmsChassisDetailTab, RelatedSubscriptionForChassis } from '@/types';

import { SurfNmsChassisCustomersPage } from './SurfNmsChassisCustomersPage';

export const SurfNmsChassisDetailPage = () => {
    const router = useRouter();
    const t = useTranslations('nms.tabs');
    const { chassisNameQuery } = router.query;
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );
    const chassisName = chassisNameQuery?.toString() || '';
    const chassisGraphqlQueryVariables: PortsForChassisQueryVariables = {
        chassisName: chassisName,
    };
    const {
        data: portsData,
        isLoading: isPortsLoading,
        error: portsError,
    } = useGetPortsForChassisQuery(chassisGraphqlQueryVariables);
    const { ports, imsNodeId } = portsData ?? {};

    const chassisDetailGraphqlQueryVariables = {
        query: imsNodeId,
    };
    const {
        data: chassisData,
        isLoading: isChassisDetailLoading,
        isFetching: isChassisDetailFetching,
    } = useGetChassisDetailQuery(chassisDetailGraphqlQueryVariables, {
        skip: !portsData,
    });
    const { chassis } = chassisData ?? {};
    const chassisId = chassis?.subscriptionId ?? '';

    const { data: servicesData, isFetching: isServicesFetching } =
        useGetRelatedSubscriptionsForChassisQuery(
            {
                first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
                after: 0,
                subscriptionId: chassisId,
                relatedSubscriptionsFilter: [
                    {
                        field: 'status',
                        value: FILTER_NON_TERMINATED_VALUE,
                    },
                ],
            },
            {
                skip: !chassis,
            },
        );
    const services: RelatedSubscriptionForChassis[] | undefined =
        servicesData?.relatedSubscriptions;

    const { data: customersData, isFetching: isCustomersFetching } =
        useGetRelatedSubscriptionsForChassisQuery({
            first: NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
            after: 0,
            subscriptionId: chassisId,
            relatedSubscriptionsFilter: [
                {
                    field: 'status',
                    value: FILTER_NON_TERMINATED_VALUE,
                },
            ],
        });
    const customersServices = customersData?.relatedSubscriptions;
    const groupedServiceDataByCustomer =
        customersServices &&
        groupData(customersServices, [
            (subscription) => subscription.customer.fullname,
            (subscription) => subscription.product.productType,
        ]);

    const chassisDetailPageTabs: WfoFilterTab<NmsChassisDetailTab, string>[] = [
        {
            id: NmsChassisDetailTab.PORTS,
            translationKey: 'ports',
            append: ports && `(${ports.length})`,
        },
        {
            id: NmsChassisDetailTab.GENERAL,
            translationKey: 'general',
        },
        {
            id: NmsChassisDetailTab.SERVICES,
            translationKey: 'services',
            append: services && `(${services.length})`,
        },
        {
            id: NmsChassisDetailTab.CUSTOMERS,
            translationKey: 'customers',
            append:
                groupedServiceDataByCustomer &&
                `(${Object.keys(groupedServiceDataByCustomer).length})`,
        },
    ];

    if (!chassisNameQuery || Array.isArray(chassisNameQuery)) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('chassis')}</p>
            {!isPortsLoading && (
                <h1>
                    <p>– {chassisName}</p>
                </h1>
            )}
        </EuiFlexGroup>
    );

    return (
        <>
            <WfoContentHeader title={<EuiPageHeader pageTitle={pageTitle} />}>
                <WfoSubscriptionActions
                    subscriptionId={chassis?.subscriptionId ?? ''}
                    isLoading={!chassis}
                />
            </WfoContentHeader>

            <WfoFilterTabs
                tabs={chassisDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            {portsError && (
                <WfoErrorWithMessage
                    error={mapRtkErrorToWfoError(portsError)}
                />
            )}
            {activeTab === NmsChassisDetailTab.PORTS && ports && (
                <SurfNmsChassisDetailPorts
                    ports={ports}
                    isFetching={isPortsLoading}
                />
            )}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                chassis?.processes &&
                imsNodeId && (
                    <SurfNmsChassisGeneralPage
                        isLoading={isChassisDetailLoading}
                        isFetching={isChassisDetailFetching}
                        chassisDetail={chassis}
                        imsNodeId={imsNodeId}
                    />
                )}
            {activeTab === NmsChassisDetailTab.SERVICES && chassis && (
                <SurfNmsChassisDetailServices
                    isFetching={isServicesFetching}
                    services={services}
                />
            )}
            {activeTab === NmsChassisDetailTab.CUSTOMERS && chassis && (
                <SurfNmsChassisCustomersPage
                    isFetching={isCustomersFetching}
                    groupedData={groupedServiceDataByCustomer}
                />
            )}
        </>
    );
};
