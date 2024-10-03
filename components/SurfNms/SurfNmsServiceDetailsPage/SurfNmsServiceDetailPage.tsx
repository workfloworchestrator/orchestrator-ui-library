import React from 'react';

import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    TreeProvider,
    WfoContentHeader,
    WfoError,
    WfoFilterTabs,
    WfoLoading,
    WfoRelatedSubscriptions,
    WfoSubscriptionActions,
    WfoSubscriptionDetailTree,
    WfoTitleWithWebsocketBadge,
    useGetSubscriptionDetailQuery,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge, SurfRealTimeSpeed } from '@/components';
import { NmsServiceStatus } from '@/types';

import { SurfNmsServiceDetailGeneral } from './SurfNmsServiceDetailGeneral';
import { ServiceDetailTab, serviceDetailTabs } from './serviceDetailTabs';
import { getSurfNmsServiceDetailsPageStyles } from './styles';

export const SurfNmsServiceDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { contentHeaderStyle } = useWithOrchestratorTheme(
        getSurfNmsServiceDetailsPageStyles,
    );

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

    const { data, isLoading, isFetching, isError } =
        useGetSubscriptionDetailQuery({
            subscriptionId,
        });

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
                                <div css={contentHeaderStyle}>
                                    <SurfNmsServiceStatusBadge
                                        serviceStatus={
                                            NmsServiceStatus.NOT_AVAILABLE
                                        }
                                        size="m"
                                    />
                                    <SurfRealTimeSpeed />
                                </div>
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
