import React from 'react';

import { EuiPanel, EuiSpacer, EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getSurfNmsServicesPortStyles } from '../styles';
import { NmsNestedPortComponentType } from '../types';

export interface SurfNmsPortDetailContainerProps {
    title: string;
    type: NmsNestedPortComponentType.CONTAINER;
    children?: React.ReactNode;
}

export const SurfNmsPortDetailContainer = ({
    title,
    children,
}: SurfNmsPortDetailContainerProps) => {
    const {
        containerWrapperTitleStyles,
        containerWrapperStyles,
        containerTitleStyles,
        portGroupContentStyle,
    } = useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    return (
        <EuiPanel
            hasBorder={false}
            paddingSize="none"
            css={containerWrapperStyles}
        >
            <EuiPanel
                hasBorder={false}
                css={containerWrapperTitleStyles}
                paddingSize="s"
                hasShadow={false}
            >
                <EuiText size="m">
                    <h4 css={containerTitleStyles}>{title}</h4>
                </EuiText>
            </EuiPanel>
            <EuiSpacer size="s" />

            <div css={portGroupContentStyle}>{children}</div>
        </EuiPanel>
    );
};
