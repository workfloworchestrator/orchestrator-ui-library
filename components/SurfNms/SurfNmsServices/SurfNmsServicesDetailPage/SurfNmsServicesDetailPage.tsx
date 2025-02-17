import React from 'react';

import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    TreeProvider,
    WfoContentHeader,
    WfoError,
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
    ServiceDetailTab,
    SurfNmsServiceDetailGeneral,
    SurfNmsServiceDetailTabs,
    SurfNmsServiceStatusBadge,
    SurfNmsServicesDetailPlannedWork,
    SurfNmsServicesDetailPorts,
    SurfNmsServicesDetailPortsNew,
    SurfRealTimeSpeed,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { getSurfNmsServiceDetailsPageStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/styles';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { useGetPlannedWorkForServiceQuery } from '@/rtk/endpoints/nmsServicePlannedWork';
import { NmsServiceStatus } from '@/types';

export const SurfNmsServicesDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { contentHeaderStyle } = useWithOrchestratorTheme(
        getSurfNmsServiceDetailsPageStyles,
    );

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(StringParam, ServiceDetailTab.PORTS),
    );

    const { data, isLoading, isError } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });

    const { data: plannedWorkData, isLoading: isPlannedWorkLoading } =
        useGetPlannedWorkForServiceQuery({
            subscriptionIds: [subscriptionId],
        });
    const groupedPlannedWork = nmsPlannedWorkGroupMapper(plannedWorkData ?? []);
    const plannedWorkCount =
        groupedPlannedWork.actualWork.length +
        groupedPlannedWork.upcomingWork.length;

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

                    <SurfNmsServiceDetailTabs
                        plannedWorkCount={plannedWorkCount}
                        activeTab={activeTab}
                        onChangeTab={onSelectedTabChanged}
                    />
                    {activeTab === ServiceDetailTab.SERVICE_CONFIGURATION && (
                        <TreeProvider>
                            <WfoSubscriptionDetailTree
                                productBlockInstances={
                                    subscriptionDetail.productBlockInstances
                                }
                                subscriptionId={subscriptionId}
                                subscriptionPath={PATH_NMS_SERVICES}
                            />
                        </TreeProvider>
                    )}
                    {activeTab === ServiceDetailTab.GENERAL && (
                        <SurfNmsServiceDetailGeneral
                            subscriptionDetail={subscriptionDetail}
                        />
                    )}
                    {activeTab === ServiceDetailTab.RELATED_SERVICES && (
                        <WfoRelatedSubscriptions
                            subscriptionId={subscriptionDetail.subscriptionId}
                            subscriptionPath={PATH_NMS_SERVICES}
                        />
                    )}
                    {activeTab === ServiceDetailTab.PLANNED_WORK && (
                        <SurfNmsServicesDetailPlannedWork
                            groupedPlannedWork={groupedPlannedWork}
                            isLoading={isPlannedWorkLoading}
                        />
                    )}
                    {activeTab === ServiceDetailTab.PORTS && (
                        <SurfNmsServicesDetailPorts
                            subscriptionId={subscriptionId}
                        />
                    )}
                    {activeTab === ServiceDetailTab.PORTS_BETA && (
                        <SurfNmsServicesDetailPortsNew
                            subscriptionId={subscriptionId}
                        />
                    )}
                    {activeTab === ServiceDetailTab.WORKFLOWS && (
                        <WfoProcessesTimeline
                            subscriptionDetailProcesses={
                                subscriptionDetail.processes?.page || []
                            }
                        />
                    )}
                </>
            )}
        </>
    );
};
