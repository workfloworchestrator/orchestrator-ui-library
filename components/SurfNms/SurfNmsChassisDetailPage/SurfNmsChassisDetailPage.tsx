import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiFlexGroup, EuiSpacer } from '@elastic/eui';
import {
    NUMBER_OF_ITEMS_REPRESENTING_ALL_ITEMS,
    WfoContentHeader,
    WfoError,
    WfoErrorWithMessage,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    WfoSubscriptionActions,
    WfoTitleWithWebsocketBadge,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsTabCounter } from '@/components';
import { SurfNmsChassisDetailAlarms } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/SurfNmsChassisDetailAlarms';
import {
    mapZabbixAlarmsToColumns,
    nonSevereLevels,
} from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/utils';
import { SurfNmsChassisDetailPorts } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailPorts';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { FILTER_NON_TERMINATED_VALUE } from '@/components/SurfNms/constants';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import {
    PortsForChassisQueryVariables,
    RelatedSubscriptionsForChassisVariables,
    useGetPortsForChassisQuery,
    useGetRelatedSubscriptionsForChassisQuery,
} from '@/rtk';
import {
    ChassisDetailQueryVariables,
    useGetChassisDetailQuery,
} from '@/rtk/endpoints/chassisDetail';
import { useGetZabbixAlarmsQuery } from '@/rtk/endpoints/zabbixAlarms';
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
        // Using a query like this is tricky and might break in the future
        // It relies on the data in the TSV colum in the backend
        // When TSV is not available the query is skipped and results in no data
        query: imsNodeId ? `imsNodeId:${imsNodeId}` : '',
    };

    const { data: chassisData, isFetching: isChassisDetailFetching } =
        useGetChassisDetailQuery(chassisDetailGraphqlQueryVariables, {
            skip: !imsNodeId,
        });

    const { chassis: chassisSubscription } = chassisData ?? {};
    const chassisId = chassisSubscription?.subscriptionId ?? '';

    const servicesGraphqlQueryVariables: RelatedSubscriptionsForChassisVariables =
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
        };
    const {
        data: servicesData,
        isFetching: isServicesFetching,
        endpointName: servicesEndpoint,
    } = useGetRelatedSubscriptionsForChassisQuery(
        servicesGraphqlQueryVariables,
        {
            skip: !chassisId,
        },
    );
    const services: RelatedSubscriptionForChassis[] | undefined =
        servicesData?.subscriptions;

    const customerServicesGraphqlQueryVariables: RelatedSubscriptionsForChassisVariables =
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
        };
    const { data: customersData, isFetching: isCustomersFetching } =
        useGetRelatedSubscriptionsForChassisQuery(
            customerServicesGraphqlQueryVariables,
            {
                skip: !chassisId,
            },
        );

    const customersServices = customersData?.subscriptions;

    const customerIds = customersServices?.map(
        (service) => service.customer.customerId,
    );
    const numberOfUniqueCustomers = new Set(customerIds).size;

    const servicesLength = services && services.length;
    const portsLength = ports?.length;

    const {
        data: alarms,
        isLoading: alarmsIsLoading,
        endpointName: customersEndpoint,
    } = useGetZabbixAlarmsQuery({
        zabbix_filter: {
            filter: {
                host: [`${chassisNameQuery}`],
            },
        },
    });
    const mappedAlarms = mapZabbixAlarmsToColumns(alarms ?? []);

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
            append: <SurfNmsTabCounter count={numberOfUniqueCustomers} />,
        },
        {
            id: NmsChassisDetailTab.ALARMS,
            translationKey: 'alarms',
            append: (
                <SurfNmsTabCounter
                    count={
                        mappedAlarms.filter(
                            (a) => !nonSevereLevels.includes(a.alarmSeverity),
                        ).length
                    }
                    isLoading={alarmsIsLoading}
                />
            ),
        },
    ];

    if (!router.isReady) {
        return <WfoLoading />;
    }

    if (!chassisNameQuery || Array.isArray(chassisNameQuery)) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('chassis')}</p>
            <h1>
                <p>– {chassisName}</p>
            </h1>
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
            <WfoContentHeader
                title={<WfoTitleWithWebsocketBadge title={pageTitle} />}
            >
                <WfoSubscriptionActions
                    subscriptionId={chassisSubscription?.subscriptionId ?? ''}
                    isLoading={isFetching}
                    subscriptionPath={PATH_NMS_SERVICES}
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
                        alarms={mappedAlarms}
                        alarmsIsLoading={alarmsIsLoading}
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                (chassisSubscription && imsNodeId ? (
                    <SurfNmsChassisGeneralPage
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
                        servicesGraphqlQueryVariables={
                            servicesGraphqlQueryVariables
                        }
                        endpointName={servicesEndpoint}
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.CUSTOMERS &&
                (customersServices ? (
                    <SurfNmsChassisCustomersPage
                        isFetching={isCustomersFetching}
                        customersServices={customersServices}
                        servicesGraphqlQueryVariables={
                            customerServicesGraphqlQueryVariables
                        }
                        endpointName={customersEndpoint}
                    />
                ) : (
                    <TabLoading />
                ))}
            {activeTab === NmsChassisDetailTab.ALARMS && (
                <SurfNmsChassisDetailAlarms
                    alarms={mappedAlarms}
                    alarmsIsLoading={alarmsIsLoading}
                />
            )}
        </>
    );
};
