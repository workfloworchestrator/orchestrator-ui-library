import React from 'react';

import Link from 'next/link';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    EuiFlexGroup,
    EuiFlexItem, // EuiPageHeader,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import type { WfoFilterTab } from '@orchestrator-ui/orchestrator-ui-components';
import {
    PATH_SUBSCRIPTIONS,
    WfoFilterTabs,
    WfoSubscriptionActions,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassisDetailTab } from '@/types';

export const SurfNmsChassisDetailPage = () => {
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );

    const chassisDetails = {
        name: 'Chassis 1',
        subscriptionId: '1234',
        customerName: 'Customer 1',
    };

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

    return (
        <>
            <EuiFlexGroup
                style={{ marginBottom: 10 }}
                justifyContent="spaceBetween"
            >
                <EuiFlexItem grow={true}>
                    <EuiText>
                        <h2>{chassisDetails.name}</h2>
                    </EuiText>
                    <EuiSpacer size="m" />
                    <EuiText>
                        <Link
                            href={`${PATH_SUBSCRIPTIONS}/${chassisDetails.subscriptionId}`}
                        >
                            {chassisDetails.subscriptionId}
                        </Link>{' '}
                        - {chassisDetails.customerName}
                    </EuiText>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <WfoSubscriptionActions
                        subscriptionId={chassisDetails.subscriptionId}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <WfoFilterTabs
                tabs={chassisDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            {activeTab === NmsChassisDetailTab.PORTS && <div>PORTS TAB</div>}
            {activeTab === NmsChassisDetailTab.GENERAL && (
                <div>GENERAL TAB</div>
            )}
            {activeTab === NmsChassisDetailTab.SERVICES && (
                <div>SERVICES TAB</div>
            )}
            {activeTab === NmsChassisDetailTab.CUSTOMERS && (
                <div>CUSTOMERS TAB</div>
            )}
        </>
    );
};
