import React from 'react';
import type { ReactNode } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiSpacer, EuiTab } from '@elastic/eui';
import {
    WfoContentHeader,
    WfoTabs,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import {
    PATH_NMS_CHASSIS,
    PATH_NMS_CUSTOMERS,
    PATH_NMS_FIBERS,
    PATH_NMS_SERVICES,
} from '@/constants-surf';

interface NmsLayoutProps {
    children: ReactNode;
    tabs?: NmsTab[];
}

interface NmsTab {
    id: number;
    translationKey: string;
    path: string;
    policyResource?: PolicyResourceSurf;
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
    {
        id: 4,
        translationKey: 'fibers',
        path: PATH_NMS_FIBERS,
        policyResource: PolicyResourceSurf.FIBERS,
    },
];

export const SurfNmsPageLayout = ({
    children,
    tabs = nmsTabs,
}: NmsLayoutProps) => {
    const router = useRouter();
    const { isAllowed } = usePolicy();
    const t = useTranslations('nms');
    const currentPath = router.pathname;

    return (
        <>
            <WfoContentHeader title={t('title')} />

            <WfoTabs>
                {tabs
                    .filter(({ policyResource }) =>
                        policyResource ? isAllowed(policyResource) : true,
                    )
                    .map(({ id, translationKey: name, path }) => (
                        <EuiTab
                            key={id}
                            isSelected={path === currentPath}
                            onClick={() => router.push(path)}
                        >
                            {t(`tabs.${name}`)}
                        </EuiTab>
                    ))}
            </WfoTabs>
            <EuiSpacer size="xxl" />
            <div
                css={{
                    // Hide the search info icon next to the table search field. Remove when the
                    // library drops the icon. Do not match on data-icon-type: EuiIcon only sets it
                    // on the first (uncached) load, so it is missing after client-side navigation.
                    '.euiFlexItem:has(.euiFieldSearch) + .euiFlexItem:has(> .euiButtonIcon)':
                        { display: 'none' },
                }}
            >
                {children}
            </div>
        </>
    );
};
