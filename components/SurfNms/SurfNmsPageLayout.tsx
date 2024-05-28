import React from 'react';
import type { ReactNode } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiPageHeader, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';

import {
    PATH_NMS_CHASSIS,
    PATH_NMS_CUSTOMERS,
    PATH_NMS_SERVICES,
} from '@/constants-surf';

interface NmsLayoutProps {
    children: ReactNode;
    tabs?: NmsTab[];
}

export interface NmsTab {
    id: number;
    translationKey: string;
    path: string;
}

export const nmsTabs: NmsTab[] = [
    {
        id: 1,
        translationKey: 'chassis',
        path: PATH_NMS_CHASSIS,
    },
    {
        id: 2,
        translationKey: 'services',
        path: PATH_NMS_SERVICES,
    },
    {
        id: 3,
        translationKey: 'customers',
        path: PATH_NMS_CUSTOMERS,
    },
];

export const SurfNmsPageLayout = ({
    children,
    tabs = nmsTabs,
}: NmsLayoutProps) => {
    const router = useRouter();
    const t = useTranslations('nms');
    const currentPath = router.pathname;

    return (
        <>
            <EuiSpacer />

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
            {children}
        </>
    );
};
