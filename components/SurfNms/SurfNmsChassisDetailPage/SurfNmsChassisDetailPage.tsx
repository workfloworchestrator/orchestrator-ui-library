import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiFlexGroup, EuiPageHeader, EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    WfoContentHeader,
    WfoError,
    WfoErrorWithMessage,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    WfoSubscriptionActions,
    groupData,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsTabCounter } from '@/components';
import { SurfNmsChassisDetailPorts } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailPorts';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import {
    PortsForChassisQueryVariables,
    useGetPortsForChassisQuery,
    useGetRelatedSubscriptionsForChassisQuery,
} from '@/rtk';
import {
    ChassisDetailQueryVariables,
    useGetChassisDetailQuery,
} from '@/rtk/endpoints/chassisDetail';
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
        isFetching: isPortsFetching,
        error: portsError,
    } = useGetPortsForChassisQuery(chassisGraphqlQueryVariables);
    const { ports, imsNodeId } = portsData ?? {};

    const chassisDetailGraphqlQueryVariables: ChassisDetailQueryVariables = {
        query: imsNodeId ?? '',
    };

    const { data: chassisData, isFetching: isChassisDetailFetching } =
        useGetChassisDetailQuery(chassisDetailGraphqlQueryVariables, {
            skip: !imsNodeId,
        });

    const { chassis: chassisSubscription } = chassisData ?? {};
    const chassisId = chassisSubscription?.subscriptionId ?? '';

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
                skip: !chassisId,
            },
        );
    const services: RelatedSubscriptionForChassis[] | undefined =
        servicesData?.relatedSubscriptions;

    const { data: customersData, isFetching: isCustomersFetching } =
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
                skip: !chassisId,
            },
        );

    const customersServices = customersData?.relatedSubscriptions;
    const groupedServiceDataByCustomer =
        customersServices &&
        groupData(customersServices, [
            (subscription) => subscription.customer.fullname,
            (subscription) => subscription.product.productType,
        ]);

    const customersLength =
        groupedServiceDataByCustomer &&
        Object.keys(groupedServiceDataByCustomer).length;
    const servicesLength = services && services.length;
    const portsLength = ports && ports.length;

    const chassisDetailPageTabs: WfoFilterTab<NmsChassisDetailTab, string>[] = [
        {
            id: NmsChassisDetailTab.PORTS,
            translationKey: 'ports',
            append: <SurfNmsTabCounter count={portsLength} />,
        },
        {
            id: NmsChassisDetailTab.GENERAL,
            translationKey: 'general',
        },
        {
            id: NmsChassisDetailTab.SERVICES,
            translationKey: 'services',
            append: <SurfNmsTabCounter count={servicesLength} />,
        },
        {
            id: NmsChassisDetailTab.CUSTOMERS,
            translationKey: 'customers',
            append: <SurfNmsTabCounter count={customersLength} />,
        },
    ];

    if (!chassisNameQuery || Array.isArray(chassisNameQuery)) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('chassis')}</p>
            {!isPortsFetching && (
                <h1>
                    <p>– {chassisName}</p>
                </h1>
            )}
        </EuiFlexGroup>
    );

    const TabLoading = () => (
        <>
            <EuiSpacer />
            <WfoLoading />
        </>
    );

    const isFetching: boolean =
        isPortsFetching ||
        isChassisDetailFetching ||
        isServicesFetching ||
        isCustomersFetching;

    return (
        <>
            <WfoContentHeader title={<EuiPageHeader pageTitle={pageTitle} />}>
                <WfoSubscriptionActions
                    subscriptionId={chassisSubscription?.subscriptionId ?? ''}
                    isLoading={isFetching}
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
            {activeTab === NmsChassisDetailTab.PORTS &&
                (ports ? (
                    <SurfNmsChassisDetailPorts
                        ports={ports}
                        isFetching={isPortsFetching}
                        onDataExport={() =>
                            console.log(
                                'Exporting SurfNmsChassisDetailPorts data',
                            )
                        }
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                (chassisSubscription && imsNodeId ? (
                    <SurfNmsChassisGeneralPage
                        isFetching={isChassisDetailFetching}
                        chassisSubscription={chassisSubscription}
                        chassisName={chassisName}
                        imsNodeId={imsNodeId}
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.SERVICES &&
                (services ? (
                    <SurfNmsChassisDetailServices
                        isFetching={isServicesFetching}
                        services={services}
                        onDataExport={() =>
                            console.log(
                                'Exporting SurfNmsChassisDetailServices data',
                            )
                        }
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.CUSTOMERS &&
                (groupedServiceDataByCustomer ? (
                    <SurfNmsChassisCustomersPage
                        isFetching={isCustomersFetching}
                        groupedData={groupedServiceDataByCustomer}
                        onDataExport={() =>
                            console.log(
                                'Exporting SurfNmsChassisCustomersPage data',
                            )
                        }
                    />
                ) : (
                    <TabLoading />
                ))}
        </>
    );
};
