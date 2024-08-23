import React, { useContext } from 'react';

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
    WfoFilterTab,
} from '@orchestrator-ui/orchestrator-ui-components';
import {
    WfoFilterTabs,
    WfoSubscriptionActions,
    useGetSubscriptionDetailQuery,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ProductType, getGrafanaPath } from '@/components';
import { SurfNmsChassisDetailPorts } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailPorts';
import { SurfNmsChassisDetailServices } from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisDetailServices';
import SurfNmsChassisGeneralPage from '@/components/SurfNms/SurfNmsChassisDetailPage/SurfNmsChassisGeneralPage';
import { getChassisNameFromSubscriptionDescription } from '@/components/SurfNms/utils';
import { SurfConfigContext } from '@/contexts';
import { NmsChassisDetail, NmsChassisDetailTab } from '@/types';

import { SurfNmsChassisCustomersPage } from './SurfNmsChassisCustomersPage';

export const SurfNmsChassisDetailPage = () => {
    const router = useRouter();
    const t = useTranslations('nms.tabs');
    const { grafanaBaseUrl, imsBaseUrl } = useContext(SurfConfigContext);
    const { chassisId } = router.query;
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );
    const subscriptionId = chassisId?.toString() || '';

    const { data, isLoading, isFetching } = useGetSubscriptionDetailQuery({
        subscriptionId: subscriptionId,
    });

    const subscriptionDetail = data?.subscription;
    const subscriptionDescription = subscriptionDetail?.description ?? '';
    const imsNodeId =
        subscriptionDetail?.productBlockInstances[0].productBlockInstanceValues.find(
            (productBlockInstance) =>
                productBlockInstance.field === 'imsNodeId',
        )?.value ?? '';
    const imsLink = `${imsBaseUrl}/form/${ProductType.NODE.toLowerCase()}/${imsNodeId}`;
    const grafanaLink =
        (subscriptionDetail &&
            `${grafanaBaseUrl}/${getGrafanaPath(subscriptionDetail)}`) ||
        '';

    const chassisDetails: NmsChassisDetail = {
        productType: ProductType.NODE,
        subscriptionDescription,
        name: getChassisNameFromSubscriptionDescription(
            subscriptionDescription,
        ),
        subscriptionId,
        imsLink,
        grafanaLink,
        owner: 'Example owner',
        status: 'Active',
        inSync: true,
        model: 'Example model',
        loopbackAddress: '1.1.1.1',
        swLoad: '11.1',
        note: '',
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

    if (!chassisId || Array.isArray(chassisId)) {
        return <WfoError />;
    }

    const pageTitle = (
        <EuiFlexGroup alignItems={'center'} gutterSize="s">
            <p>{t('chassis')}</p>
            {!isLoading && (
                <h1>
                    <p>– {chassisDetails.name}</p>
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
            {activeTab === NmsChassisDetailTab.PORTS && (
                <SurfNmsChassisDetailPorts chassisName={chassisDetails.name} />
            )}
            {activeTab === NmsChassisDetailTab.GENERAL &&
                subscriptionDetail && (
                    <SurfNmsChassisGeneralPage
                        isLoading={isLoading}
                        isFetching={isFetching}
                        chassisDetail={chassisDetails}
                        subscriptionDetail={subscriptionDetail}
                    />
                )}
            {activeTab === NmsChassisDetailTab.SERVICES && (
                <SurfNmsChassisDetailServices chassisId={chassisId} />
            )}
            {activeTab === NmsChassisDetailTab.CUSTOMERS && (
                <SurfNmsChassisCustomersPage chassisId={chassisId} />
            )}
        </>
    );
};
