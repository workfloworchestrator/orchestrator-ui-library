import React from 'react';

import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    EuiFlexGroup,
    EuiFlexItem, // EuiPageHeader,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import {
    WfoError,
    WfoFilterTab,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    WfoFilterTabs,
    WfoSubscriptionActions,
    useGetSubscriptionDetailQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ProductType } from '@/components';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { NmsChassisDetail, NmsChassisDetailTab } from '@/types';

export const SurfNmsChassisDetailPage = () => {
    const router = useRouter();
    const { chassisId } = router.query;

    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );

    const chassisDetails: NmsChassisDetail = {
        id: '17da6d09-21af-4d63-aec6-262a3e28b52d',
        productType: ProductType.NODE,
        subscriptionDescription: 'Example chassis description',
        name: 'Example chassis name',
        subscriptionId: '7cc3b587-b90b-47e7-9a6b-8e6fee7dfbbf',
        owner: 'Example owner',
        status: 'Active',
        inSync: true,
        model: 'Example model',
        loopbackAddress: '1.1.1.1',
        swLoad: '11.',
        note: '',
    };

    const { data: subscriptionDetail, isFetching } =
        useGetSubscriptionDetailQuery({
            subscriptionId: chassisDetails.subscriptionId,
        });

    const chassisDetailPageTabs: WfoFilterTab<NmsChassisDetailTab, string>[] = [
        {
            id: NmsChassisDetailTab.PORTS,
            translationKey: 'ports',
        },
        {
            id: NmsChassisDetailTab.GENERAL,
            translationKey: 'general',
        },
        {
            id: NmsChassisDetailTab.SERVICES,
            translationKey: 'services',
        },
        {
            id: NmsChassisDetailTab.CUSTOMERS,
            translationKey: 'customers',
        },
    ];

    if (!chassisId || Array.isArray(chassisId)) {
        return <WfoError />;
    }

    return (
        <>
            <EuiFlexGroup justifyContent="spaceBetween">
                <EuiFlexItem grow={true}>
                    <EuiText>
                        <h2>{'Example chassis detail'}</h2>
                    </EuiText>
                    <EuiSpacer size="m" />
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <WfoSubscriptionActions
                        subscriptionId={chassisDetails.subscriptionId}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiSpacer size="m" />
            <WfoFilterTabs
                tabs={chassisDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            {activeTab === NmsChassisDetailTab.PORTS && <div>PORTS TAB</div>}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                subscriptionDetail && (
                    <SurfNmsChassisGeneralPage
                        isLoading={isFetching}
                        chassisDetail={chassisDetails}
                        subscriptionDetail={subscriptionDetail.subscription}
                    />
                )}
            {activeTab === NmsChassisDetailTab.SERVICES && (
                <SurfNmsChassisDetailServices chassisId={chassisId} />
            )}
            {activeTab === NmsChassisDetailTab.CUSTOMERS && (
                <div>CUSTOMERS TAB</div>
            )}
        </>
    );
};
