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
    SurfNmsServicesDetailPortsDEPRECATED,
    nmsPlannedWorkGroupMapper,
} from '@/components';
import { getPortDetails } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/mapNestedProductBlockToNestedComponent';
import { useNmsNestedProductBlock } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/useNestedPortComponents';
import { SurfRealTimePortMetrics } from '@/components/SurfRealTime/SurfRealTimePortMetrics';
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
    ProductTag.SP,
    ProductTag.SPNL,
];

export const SurfNmsServiceDetailPage = () => {
    const router = useRouter();
    const subscriptionId = router.query.subscriptionId as string;

    const { data, isLoading, isError } = useGetSubscriptionDetailQuery({
        subscriptionId,
    });

    const isBetaPortTag =
        data?.subscription.product.tag &&
        betaPortTags.includes(data.subscription.product.tag);

    const { isLoading: isLoadingNms, nmsNestedProductBlock } =
        useNmsNestedProductBlock(subscriptionId, !isBetaPortTag);
    const portDetails = getPortDetails(nmsNestedProductBlock);
    const portDetail = portDetails[0];
    const isSinglePort = portDetails.length === 1;
    // For beta port tags the port list is fetched asynchronously; until it
    // resolves the port count is unknown. Flag this so the header metrics skip
    // the subscription-aggregated traffic socket for what may be a single port.
    const isPortInfoLoading =
        (Boolean(isBetaPortTag) && !nmsNestedProductBlock) || isLoadingNms;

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
                                physicalPort={portDetail?.physicalPort}
                                nodeId={portDetail?.node}
                                isSinglePort={isSinglePort}
                                isPortInfoLoading={isPortInfoLoading}
                                size={'m'}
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
