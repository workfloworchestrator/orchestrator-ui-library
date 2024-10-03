import React from 'react';

import { EuiText } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { getSurfRealTimeSpeedStyles } from './styles';

export const SurfRealTimeSpeed = () => {
    const { containerStyle } = useWithOrchestratorTheme(
        getSurfRealTimeSpeedStyles,
    );

    return (
        <div css={containerStyle}>
            <EuiText size="s">
                <strong>REAL TIME IN</strong> 252,42 Mock
            </EuiText>
            <EuiText size="s">
                <strong>REAL TIME OUT</strong> 252,42 Mock
            </EuiText>
        </div>
    );
};
