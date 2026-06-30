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
    SurfNmsServiceDetailPorts,
    SurfNmsServiceDetailTabs,
    SurfNmsServicesDetailPlannedWork,
    SurfNmsServicesDetailPortsDEPRECATED,
    SurfRealTimeSpeed,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { getPortDetails } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/mapNestedProductBlockToNestedComponent';
import { useNmsNestedProductBlock } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/useNestedPortComponents';
import { getSurfNmsServiceDetailsPageStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/styles';
import { hasPortStatus } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/utils';
import { SurfRealTimePortStatus } from '@/components/SurfRealTime/SurfRealTimePortStatus';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { useGetPlannedWorkForServiceQuery } from '@/rtk/endpoints/nmsServicePlannedWork';
import { ProductTag } from '@/types';

export const supportedProductTags: string[] = [
    ProductTag.LP,
    ProductTag.LR,
    ProductTag.L2VPN,
    ProductTag.L3VPN,
    ProductTag.IPS,
    ProductTag.IPBGP,
    ProductTag.NSILP,
];

// These product tags show NMS data from the newer ports backend
const betaPortTags: string[] = [
    ProductTag.LP,
    ProductTag.LR,
    ProductTag.NSILP,
    ProductTag.L2VPN,
    ProductTag.L3VPN,
    ProductTag.IPS,
    ProductTag.IPBGP,
];

export const SurfNmsServiceDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { contentHeaderStyle } = useWithOrchestratorTheme(
        getSurfNmsServiceDetailsPageStyles,
    );

    const { data, isLoading, isError } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });

    const isBetaPortTag =
        data?.subscription.product.tag &&
        betaPortTags.includes(data.subscription.product.tag);

    const { isLoading: isLoadingNms, nmsNestedProductBlock } =
        useNmsNestedProductBlock(subscriptionId, !isBetaPortTag);
    const portDetail = getPortDetails(nmsNestedProductBlock)[0];

    const shouldShowPortTab =
        data?.subscription.product.tag &&
        supportedProductTags.includes(data.subscription.product.tag);

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(
            StringParam,
            shouldShowPortTab
                ? ServiceDetailTab.PORTS
                : ServiceDetailTab.SERVICE_CONFIGURATION,
        ),
    );

    const { data: plannedWorkData = [], isLoading: isPlannedWorkLoading } =
        useGetPlannedWorkForServiceQuery({
            subscriptionIds: subscriptionId,
        });

    const groupedPlannedWork = nmsPlannedWorkGroupMapper(plannedWorkData);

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

    const hiddenTabs = shouldShowPortTab ? [] : [ServiceDetailTab.PORTS];
    const hasPortStatusForSubscription = hasPortStatus(subscriptionDetail);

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
                                {hasPortStatusForSubscription && portDetail && (
                                    <SurfRealTimePortStatus
                                        physicalPort={portDetail.physicalPort}
                                        nodeId={portDetail.node}
                                    />
                                )}
                                <SurfRealTimeSpeed
                                    shouldShowPortTab={shouldShowPortTab}
                                    subscriptionId={
                                        subscriptionDetail.subscriptionId
                                    }
                                />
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
                        hiddenTabs={hiddenTabs}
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
                    {activeTab === ServiceDetailTab.PORTS &&
                        (isBetaPortTag ? (
                            <SurfNmsServiceDetailPorts
                                nmsNestedProductBlock={nmsNestedProductBlock}
                                isLoading={isLoadingNms}
                            />
                        ) : (
                            <SurfNmsServicesDetailPortsDEPRECATED
                                subscriptionId={subscriptionId}
                            />
                        ))}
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
