import React from 'react';

import { useTranslations } from 'next-intl';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiHorizontalRule,
    EuiText,
} from '@elastic/eui';
import {
    StepStatus,
    WfoStepStatusIcon,
    getWorkflowStepsStyles,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

// Mirrors the "User input" header the orchestrator shows above workflow forms.
// The title is shared with the orchestrator, the subtitle is CIM specific.
type SurfFormHeaderProps = {
    subtitleKey: 'openServiceTicket' | 'sendEmail';
};

export const SurfFormHeader = ({ subtitleKey }: SurfFormHeaderProps) => {
    const t = useTranslations('processes.steps');
    const tCim = useTranslations('cim.serviceTickets.form');
    const { getStepHeaderStyle, stepListContentBoldTextStyle } =
        useWithOrchestratorTheme(getWorkflowStepsStyles);

    return (
        <>
            <EuiFlexGroup gutterSize="none" css={getStepHeaderStyle(false)}>
                <WfoStepStatusIcon stepStatus={StepStatus.FORM} />
                <EuiFlexItem grow={0}>
                    <EuiText css={stepListContentBoldTextStyle}>
                        {t('userInput')}
                    </EuiText>
                    <EuiText>{tCim(subtitleKey)}</EuiText>
                </EuiFlexItem>
            </EuiFlexGroup>
            <EuiHorizontalRule />
        </>
    );
};
