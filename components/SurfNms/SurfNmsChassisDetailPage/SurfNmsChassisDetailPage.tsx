import React from 'react';

import Link from 'next/link';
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
    PATH_SUBSCRIPTIONS,
    WfoFilterTabs,
    WfoSubscriptionActions,
    useGetSubscriptionDetailQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ProductType } from '@/components';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { NmsChassisDetail, NmsChassisDetailTab } from '@/types';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';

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
        subscriptionDescription: 'Node Asd002A asd002a-jnx-01-vtb',
        name: 'Asd002a-jnx-01-vtb',
        subscriptionId: '7cc3b587-b90b-47e7-9a6b-8e6fee7dfbbf',
        owner: 'SURFnet netwerk',
        status: 'Active',
        inSync: true,
        model: 'MX2008',
        loopbackAddress: '145.145.1.1',
        swLoad: '19.4',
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
                        <h2>{chassisDetails.name}</h2>
                    </EuiText>
                    <EuiSpacer size="m" />
                    <EuiFlexGroup alignItems="center" gutterSize="s">
                        <Link
                            href={`${PATH_SUBSCRIPTIONS}/${chassisDetails.subscriptionId}`}
                        >
                            {chassisDetails.id}
                        </Link>
                        <EuiText>–</EuiText>
                        <EuiText>
                            <b>{chassisDetails.owner}</b>{' '}
                        </EuiText>
                    </EuiFlexGroup>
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
