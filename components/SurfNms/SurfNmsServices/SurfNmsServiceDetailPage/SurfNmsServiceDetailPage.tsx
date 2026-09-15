import React, { useState } from 'react';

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
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    ServiceDetailTab,
    SurfNmsServiceDetailGeneral,
    SurfNmsServiceDetailPorts,
    SurfNmsServiceDetailTabs,
    SurfNmsServicesDetailPlannedWork,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { useNmsNestedProductBlock } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/useNestedPortComponents';
import { SurfRealTimePortMetrics } from '@/components/SurfRealTime/SurfRealTimePortMetrics';
import { PATH_NMS_SERVICES } from '@/constants-surf';
import { useGetPlannedWorkForServiceQuery } from '@/rtk/endpoints/nmsServicePlannedWork';
import { ProductTag } from '@/types';

export const supportedProductTags: string[] = [
    ProductTag.IPBGP,
    ProductTag.IPS,
    ProductTag.L2VPN,
    ProductTag.L3VPN,
    ProductTag.LP,
    ProductTag.LR,
    ProductTag.NSILP,
];
// TODO?: ProductTag.SP,
// TODO?: ProductTag.SPNL,

export const SurfNmsServiceDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { data, isLoading, isError } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });
    const productTag = data?.subscription.product.tag;

    const shouldShowPortTab =
        productTag && supportedProductTags.includes(productTag);

    const { isLoading: isLoadingNms, nmsNestedProductBlock } =
        useNmsNestedProductBlock(subscriptionId, !shouldShowPortTab);

    const [activeTab, setActiveTab] = useQueryParam(
        'activeTab',
        withDefault(
            StringParam,
            shouldShowPortTab
                ? ServiceDetailTab.PORTS
                : ServiceDetailTab.SERVICE_CONFIGURATION,
        ),
    );

    const [beginTimestamp] = useState(() => {
        const yearBeforeDate = new Date();
        yearBeforeDate.setFullYear(yearBeforeDate.getFullYear() - 1);
        return yearBeforeDate.toISOString();
    });
    const { data: plannedWorkData = [], isLoading: isPlannedWorkLoading } =
        useGetPlannedWorkForServiceQuery({
            subscriptionId: subscriptionId,
            beginTimestamp,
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
                            <SurfRealTimePortMetrics
                                subscriptionId={
                                    subscriptionDetail.subscriptionId
                                }
                                isLoadingNms={isLoadingNms}
                                nmsNestedProductBlock={nmsNestedProductBlock}
                            />
                        }
                    >
                        <WfoSubscriptionActions
                            subscriptionId={subscriptionId}
                            subscriptionPath={PATH_NMS_SERVICES}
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
                        />
                    )}
                    {activeTab === ServiceDetailTab.PLANNED_WORK && (
                        <SurfNmsServicesDetailPlannedWork
                            groupedPlannedWork={groupedPlannedWork}
                            isLoading={isPlannedWorkLoading}
                        />
                    )}
                    {activeTab === ServiceDetailTab.PORTS && (
                        <SurfNmsServiceDetailPorts
                            nmsNestedProductBlock={nmsNestedProductBlock}
                            isLoading={isLoadingNms}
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
