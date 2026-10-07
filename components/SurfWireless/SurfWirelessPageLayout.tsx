import React from 'react';
import type { ReactElement, ReactNode } from 'react';

import { useTranslations } from 'next-intl';

import { EuiSpacer } from '@elastic/eui';
import { WfoContentHeader } from '@orchestrator-ui/orchestrator-ui-components';

interface SurfWirelessPageLayoutProps {
    children: ReactNode;
    title?: string;
    actions?: ReactElement;
}

export const SurfWirelessPageLayout = ({
    children,
    title,
    actions,
}: SurfWirelessPageLayoutProps) => {
    const t = useTranslations('wireless');

    return (
        <>
            <WfoContentHeader title={title ?? t('title')}>
                {actions}
            </WfoContentHeader>
            <EuiSpacer size="l" />
            {children}
        </>
    );
};
