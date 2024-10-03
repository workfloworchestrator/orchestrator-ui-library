import React from 'react';

import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiFlexGroup, EuiFlexItem } from '@elastic/eui';
import {
    TreeProvider,
    WfoCogFill,
    WfoContentHeader,
    WfoCubeSolid,
    WfoError,
    WfoFilterTab,
    WfoFilterTabs,
    WfoLoading,
    WfoPlayCircle,
    WfoRelatedSubscriptions,
    WfoShare,
    WfoSubscriptionActions,
    WfoSubscriptionDetailTree,
    WfoTitleWithWebsocketBadge,
    useGetSubscriptionDetailQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceDetailGeneral } from '@/components/SurfNms/SurfNmsServiceDetailsPage/SurfNmsServiceDetailGeneral';

export const SurfNmsServiceDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    //// Todo move to different file
    enum ServiceDetailTab {
        SERVICE_CONFIGURATION_TAB = 'service-configuration',
        GENERAL_TAB = 'general',
        RELATED_SERVICES_TAB = 'related-services',
        PLANNED_WORK = 'planned-work',
    }
    // Todo: fix translation keys
    const serviceDetailTabs: WfoFilterTab<ServiceDetailTab>[] = [
        {
            id: ServiceDetailTab.SERVICE_CONFIGURATION_TAB,
            translationKey: 'serviceConfiguration',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoCogFill
                            width="16"
                            height="16"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.GENERAL_TAB,
            translationKey: 'general',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoCubeSolid
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.RELATED_SERVICES_TAB,
            translationKey: 'relatedSubscriptions',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoShare width="16" height="16" color="currentColor" />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
        {
            id: ServiceDetailTab.PLANNED_WORK,
            translationKey: 'workflows',
            prepend: (
                <EuiFlexGroup justifyContent={'center'}>
                    <EuiFlexItem>
                        <WfoPlayCircle
                            width="18"
                            height="18"
                            color="currentColor"
                        />
                    </EuiFlexItem>
                </EuiFlexGroup>
            ),
        },
    ];
    ///////////

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(StringParam, ServiceDetailTab.SERVICE_CONFIGURATION_TAB),
    );
    const selectedTab = ((): ServiceDetailTab => {
        return (
            serviceDetailTabs.find(({ id }) => id === activeTab)?.id ||
            ServiceDetailTab.SERVICE_CONFIGURATION_TAB
        );
    })();

    // Fetch subscription
    const { data, isLoading, isFetching, isError } =
        useGetSubscriptionDetailQuery({
            subscriptionId,
        });

    // Determine if it is a L2VPN
    // - Render either new component of existing ones

    const onSelectedTabChanged = (tab: ServiceDetailTab) => {
        setActiveTab(tab);
    };
    const subscriptionDetail = data?.subscription;

    return (
        <>
            {(isError && <WfoError />) ||
                (isLoading && <WfoLoading />) ||
                (subscriptionDetail && subscriptionDetail.subscriptionId && (
                    <>
                        <WfoContentHeader
                            title={
                                <WfoTitleWithWebsocketBadge
                                    title={subscriptionDetail.description}
                                />
                            }
                            subtitle={
                                <h1>Todo: Realtime in and out component</h1>
                            }
                        >
                            <WfoSubscriptionActions
                                subscriptionId={subscriptionId}
                            />
                        </WfoContentHeader>

                        <WfoFilterTabs
                            tabs={serviceDetailTabs}
                            selectedTab={selectedTab}
                            translationNamespace="subscriptions.detail.tabs"
                            onChangeTab={onSelectedTabChanged}
                        />

                        {selectedTab ===
                            ServiceDetailTab.SERVICE_CONFIGURATION_TAB && (
                            <TreeProvider>
                                <WfoSubscriptionDetailTree
                                    productBlockInstances={
                                        subscriptionDetail.productBlockInstances
                                    }
                                    subscriptionId={subscriptionId}
                                />
                            </TreeProvider>
                        )}

                        {selectedTab === ServiceDetailTab.GENERAL_TAB && (
                            <SurfNmsServiceDetailGeneral
                                subscriptionDetail={subscriptionDetail}
                                isFetching={isFetching}
                            />
                        )}
                        {selectedTab ===
                            ServiceDetailTab.RELATED_SERVICES_TAB &&
                            data && (
                                <WfoRelatedSubscriptions
                                    subscriptionId={
                                        subscriptionDetail.subscriptionId
                                    }
                                />
                            )}
                        {selectedTab === ServiceDetailTab.PLANNED_WORK && (
                            <h1>Planned Work</h1>
                        )}
                    </>
                )) || <h1>Unknown subscriptionId: {subscriptionId}</h1>}
        </>
    );
};
