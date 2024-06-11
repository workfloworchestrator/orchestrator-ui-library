import React from 'react';

import { useTranslations } from 'next-intl';
import { StringParam, useQueryParam, withDefault } from 'use-query-params';

import { EuiPageHeader, EuiSpacer } from '@elastic/eui';
import type { WfoFilterTab } from '@orchestrator-ui/orchestrator-ui-components';
import { WfoFilterTabs } from '@orchestrator-ui/orchestrator-ui-components';

import { NmsChassisDetailTab } from '@/types';

export const SurfNmsChassisDetailPage = () => {
    const t = useTranslations('nms.chassis.detail');
    const [activeTab, setActiveTab] = useQueryParam<string, string>(
        'activeTab',
        withDefault(StringParam, NmsChassisDetailTab.PORTS),
    );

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
            <EuiPageHeader pageTitle={t('title')} />
            <EuiSpacer size="m" />
            <WfoFilterTabs
                tabs={chassisDetailPageTabs}
                selectedTab={activeTab}
                translationNamespace="nms.chassis.detail.tabs"
                onChangeTab={(selectedTab) => setActiveTab(selectedTab)}
            />
            Tab: {activeTab}
            <EuiSpacer size="xxl" />
        </>
    );
};
