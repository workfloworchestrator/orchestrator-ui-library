import React from 'react';

import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    TreeProvider,
    WfoContentHeader,
    WfoError,
    WfoFilterTabs,
    WfoLoading,
    WfoProcessesTimeline,
    WfoRelatedSubscriptions,
    WfoSubscriptionActions,
    WfoSubscriptionDetailTree,
    WfoTitleWithWebsocketBadge,
    useGetSubscriptionDetailQuery,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfNmsServiceStatusBadge,
    SurfNmsServicesDetailPorts,
    SurfRealTimeSpeed,
} from '@/components';
import { SurfNmsServiceDetailGeneral } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailGeneral/SurfNmsServiceDetailGeneral';
import { SurfNmsServicesDetailPlannedWork } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPlannedWork/SurfNmsServicesDetailPlannedWork';
import {
    ServiceDetailTab,
    serviceDetailTabs,
} from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/serviceDetailTabs';
import { getSurfNmsServiceDetailsPageStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/styles';
import { NmsServiceStatus } from '@/types';

export const SurfNmsServicesDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { contentHeaderStyle } = useWithOrchestratorTheme(
        getSurfNmsServiceDetailsPageStyles,
    );

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(StringParam, ServiceDetailTab.SERVICE_CONFIGURATION),
    );
    const selectedTab =
        serviceDetailTabs.find(({ id }) => id === activeTab)?.id ||
        ServiceDetailTab.SERVICE_CONFIGURATION;

    const { data, isLoading, isFetching, isError } =
        useGetSubscriptionDetailQuery({
            subscriptionId,
        });

    const onSelectedTabChanged = (tab: ServiceDetailTab) => {
        setActiveTab(tab);
    };
    const subscriptionDetail = data?.subscription;

    if (isError) {
        return <WfoError />;
    }

    if (isLoading) {
        return <WfoLoading />;
    }

    if (!subscriptionDetail) {
        return <h1>Unknown subscriptionId: {subscriptionId}</h1>;
    }

    return (
        <>
            {subscriptionDetail?.subscriptionId && (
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
                        translationNamespace="nms.services.tabs"
                        onChangeTab={onSelectedTabChanged}
                    />
                    {selectedTab === ServiceDetailTab.SERVICE_CONFIGURATION && (
                        <TreeProvider>
                            <WfoSubscriptionDetailTree
                                productBlockInstances={
                                    subscriptionDetail.productBlockInstances
                                }
                                subscriptionId={subscriptionId}
                            />
                        </TreeProvider>
                    )}
                    {selectedTab === ServiceDetailTab.GENERAL && (
                        <SurfNmsServiceDetailGeneral
                            subscriptionDetail={subscriptionDetail}
                            isFetching={isFetching}
                        />
                    )}
                    {selectedTab === ServiceDetailTab.RELATED_SERVICES && (
                        <WfoRelatedSubscriptions
                            subscriptionId={subscriptionDetail.subscriptionId}
                        />
                    )}
                    {selectedTab === ServiceDetailTab.PLANNED_WORK && (
                        <SurfNmsServicesDetailPlannedWork
                            subscriptionId={subscriptionDetail.subscriptionId}
                        />
                    )}
                    {selectedTab === ServiceDetailTab.PORTS && (
                        <SurfNmsServicesDetailPorts
                            subscriptionId={subscriptionId}
                        />
                    )}
                    {selectedTab === ServiceDetailTab.WORKFLOWS && (
                        <WfoProcessesTimeline
                            subscriptionDetailProcesses={
                                subscriptionDetail.processes.page
                            }
                        />
                    )}
                </>
            )}
        </>
    );
};
