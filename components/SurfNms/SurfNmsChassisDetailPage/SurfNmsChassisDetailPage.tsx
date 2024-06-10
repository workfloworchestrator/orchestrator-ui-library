import React from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiPageHeader, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';

import { NmsChassisDetailTabs } from '../types';

export const SurfNmsChassisDetailPage = () => {
    const router = useRouter();
    const t = useTranslations('nms');
    const currentPath = router.pathname;

    const tabs: string[] = [];

    return (
        <>
            <EuiPageHeader pageTitle={t('title')} />
            <EuiSpacer size="m" />
            <EuiTabs>
                {tabs.map(({ id, translationKey: name, path }) => (
                    <EuiTab
                        key={id}
                        isSelected={path === currentPath}
                        onClick={() => router.push(path)}
                    >
                        {t(`tabs.${name}`)}
                    </EuiTab>
                ))}
            </EuiTabs>
            <EuiSpacer size="xxl" />
        </>
    );
};
