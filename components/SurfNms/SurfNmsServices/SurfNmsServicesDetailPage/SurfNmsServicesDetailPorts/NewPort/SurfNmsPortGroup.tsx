import React, { FC } from 'react';

import { EuiPanel, EuiSpacer, EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getSurfNmsServicesPortStyles } from '../styles';

export type SurfNmsPortGroupProps = {
    title?: string;
    children: React.ReactNode;
};

export const SurfNmsPortGroup: FC<SurfNmsPortGroupProps> = ({
    title,
    children,
}) => {
    const { esiWrapperTitleStyles, esiWrapperStyles, portGroupContentStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    return (
        <EuiPanel paddingSize="none" css={esiWrapperStyles}>
            <EuiPanel
                css={esiWrapperTitleStyles}
                paddingSize="s"
                hasShadow={false}
            >
                <EuiText>
                    <h4>{title}</h4>
                </EuiText>
            </EuiPanel>
            <EuiSpacer size="s" />

            <div css={portGroupContentStyle}>{children}</div>
        </EuiPanel>
    );
};
