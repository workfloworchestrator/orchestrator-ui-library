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
    const { esiWrapperTitleStyles, esiWrapperStyles } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    // Todo: fix magic values
    return (
        <EuiPanel
            paddingSize="none"
            css={[esiWrapperStyles, { width: 'fit-content', flexGrow: 0 }]}
        >
            <EuiPanel
                css={esiWrapperTitleStyles}
                paddingSize="s"
                hasShadow={false}
            >
                <EuiText>
                    <h4>{title}</h4>
                </EuiText>
            </EuiPanel>
            <EuiSpacer size={'s'} />

            <div css={{ padding: '10px' }}>{children}</div>
        </EuiPanel>
    );
};
