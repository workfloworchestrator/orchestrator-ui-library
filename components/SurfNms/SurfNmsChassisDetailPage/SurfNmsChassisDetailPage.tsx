import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPageHeader,
    EuiSpacer,
} from '@elastic/eui';
import {
    WfoError,
    WfoErrorWithMessage,
    WfoFilterTab,
    mapRtkErrorToWfoError,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    WfoFilterTabs,
    WfoSubscriptionActions,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsChassisDetailPorts } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailPorts';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import {
    PortsForChassisQueryVariables,
    useGetPortsForChassisQuery,
} from '@/rtk';
import { useGetChassisDetailQuery } from '@/rtk/endpoints/chassisDetail';
import { NmsChassisDetailTab } from '@/types';

import { SurfNmsChassisCustomersPage } from './SurfNmsChassisCustomersPage';

export const SurfNmsChassisDetailPage = () => {
    const router = useRouter();
    const t = useTranslations('nms.tabs');
    const { chassisNameQuery } = router.query;
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );
    const chassisName = chassisNameQuery?.toString() || '';
    const chassisGraphqlQueryVariables: PortsForChassisQueryVariables = {
        chassisName: chassisName,
    };
    const {
        data: portsData,
        isLoading: isPortsLoading,
        error: portsError,
    } = useGetPortsForChassisQuery(chassisGraphqlQueryVariables);
    const { ports, imsNodeId } = portsData ?? {};

    const chassisDetailGraphqlQueryVariables = {
        query: imsNodeId,
    };
    const {
        data: chassisData,
        isLoading: isChassisDetailLoading,
        isFetching: isChassisDetailFetching,
    } = useGetChassisDetailQuery(chassisDetailGraphqlQueryVariables, {
        skip: !portsData,
    });
    const { chassis } = chassisData ?? {};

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

    if (!chassisNameQuery || Array.isArray(chassisNameQuery)) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('chassis')}</p>
            {!isPortsLoading && (
                <h1>
                    <p>– {chassisName}</p>
                </h1>
            )}
        </EuiFlexGroup>
    );

    return (
        <>
            <EuiSpacer />
            <EuiFlexGroup justifyContent="spaceBetween">
                <EuiFlexItem grow={true}>
                    <EuiPageHeader pageTitle={pageTitle} />
                    <EuiSpacer size="m" />
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <WfoSubscriptionActions
                        subscriptionId={chassis?.subscriptionId ?? ''}
                        isLoading={!chassis}
                    />
                </EuiFlexItem>
            </EuiFlexGroup>
            <WfoFilterTabs
                tabs={chassisDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            {portsError && (
                <WfoErrorWithMessage
                    error={mapRtkErrorToWfoError(portsError)}
                />
            )}
            {activeTab === NmsChassisDetailTab.PORTS && ports && (
                <SurfNmsChassisDetailPorts
                    ports={ports}
                    isFetching={isPortsLoading}
                />
            )}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                chassis?.processes &&
                imsNodeId && (
                    <SurfNmsChassisGeneralPage
                        isLoading={isChassisDetailLoading}
                        isFetching={isChassisDetailFetching}
                        chassisDetail={chassis}
                        imsNodeId={imsNodeId}
                    />
                )}
            {activeTab === NmsChassisDetailTab.SERVICES && chassis && (
                <SurfNmsChassisDetailServices
                    chassisId={chassis.subscriptionId}
                />
            )}
            {activeTab === NmsChassisDetailTab.CUSTOMERS && chassis && (
                <SurfNmsChassisCustomersPage
                    chassisId={chassis.subscriptionId}
                />
            )}
        </>
    );
};
