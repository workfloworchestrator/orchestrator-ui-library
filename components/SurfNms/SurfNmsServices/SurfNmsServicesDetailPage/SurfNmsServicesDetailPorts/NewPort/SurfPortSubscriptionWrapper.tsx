import React, { FC, ReactNode } from 'react';

import { EuiPanel, EuiSpacer, EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';

export type SurfPortSubscriptionWrapperProps = {
    title: string;
    children: ReactNode;
};

export const SurfPortSubscriptionWrapper: FC<
    SurfPortSubscriptionWrapperProps
> = ({ title, children }) => {
    const { esiWrapperStyles } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );

    return (
        <EuiPanel paddingSize="none">
            <EuiPanel css={esiWrapperStyles} paddingSize="s" hasShadow={false}>
                <EuiText>
                    <h4>{title}</h4>
                </EuiText>
            </EuiPanel>
            <EuiSpacer size="s" />
            {children}
        </EuiPanel>
    );
};
