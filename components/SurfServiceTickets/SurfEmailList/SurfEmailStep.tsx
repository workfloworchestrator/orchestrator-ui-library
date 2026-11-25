import React, { LegacyRef } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiFlexItem, EuiPanel, EuiText } from '@elastic/eui';
import {
    WfoCheckmarkCircleFill,
    WfoChevronDown,
    WfoChevronUp,
    WfoContactEnvelopeFill,
    formatDate,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfAvatar } from '@/components/SurfAvatar/SurfAvatar';
import { SurfEmailStepContent } from '@/components/SurfServiceTickets/SurfEmailList/SurfEmailStepContent';
import { getStyles } from '@/components/SurfServiceTickets/SurfEmailList/styles';
import { getUniqueCustomersFromEmails } from '@/components/SurfServiceTickets/SurfServiceTicketDetailPage/utils';
import { EmailListItem, ServiceTicketLogType } from '@/types';

export interface WfoEmailStepProps {
    emailListItem: EmailListItem;
    onToggleStepDetail: () => void;
}

export const SurfEmailStep = React.forwardRef(
    (
        { emailListItem, onToggleStepDetail }: WfoEmailStepProps,
        ref: LegacyRef<HTMLDivElement>,
    ) => {
        const t = useTranslations(
            'cim.serviceTickets.detail.tabDetails.sentEmails',
        );
        const { theme } = useOrchestratorTheme();
        const { isExpanded, step } = emailListItem;

        const {
            getStepHeaderStyle,
            stepHeaderRightStyle,
            stepListContentBoldTextStyle,
            stepDurationStyle,
            stepRowStyle,
            deletedEmailStyle,
            steplListRfoLabelStyle,
            stepListStepNameStyle,
            getStepToggleExpandStyle,
        } = useWithOrchestratorTheme(getStyles);

        const hasStepContent = step.emails?.length > 0;
        const sentOn = `${t('sentOn')} ${formatDate(step.executed)} ${t(
            'by',
        )} ${step.sentBy}`;
        const stepShowLabel = isExpanded ? t('showLess') : t('showMore');
        const sortedEmails = step.emails.toSorted((a, b) =>
            a.customer.customer_name.localeCompare(b.customer.customer_name),
        );
        const uniqueCustomersWithEmails =
            getUniqueCustomersFromEmails(sortedEmails);

        return (
            <div ref={ref}>
                <EuiPanel
                    hasBorder={false}
                    hasShadow
                    css={!hasStepContent && deletedEmailStyle}
                >
                    <EuiFlexGroup
                        css={getStepHeaderStyle(hasStepContent)}
                        onClick={() => hasStepContent && onToggleStepDetail()}
                    >
                        <SurfAvatar
                            stepStatus={
                                hasStepContent
                                    ? step.status
                                    : ServiceTicketLogType.CLOSE
                            }
                            icon={<WfoContactEnvelopeFill />}
                            extraIcon={
                                <WfoCheckmarkCircleFill
                                    color={
                                        hasStepContent
                                            ? theme.colors.success
                                            : theme.colors.disabled
                                    }
                                />
                            }
                        />

                        <EuiFlexItem grow={0}>
                            <EuiText
                                size="m"
                                css={stepListContentBoldTextStyle}
                            >
                                {step.name && (
                                    <span css={stepListStepNameStyle}>
                                        {step.name}
                                    </span>
                                )}
                                {step.isSendRfoReport && (
                                    <span css={steplListRfoLabelStyle}>
                                        {step.name && '- '}
                                        {t('reasonForOutageUpdate')}
                                    </span>
                                )}
                            </EuiText>
                            <EuiText size="m" color={'subdued'}>
                                {sentOn}
                            </EuiText>
                        </EuiFlexItem>

                        <EuiFlexGroup css={stepRowStyle}>
                            {step.executed && (
                                <>
                                    <EuiFlexItem
                                        grow={0}
                                        css={stepHeaderRightStyle}
                                    >
                                        {hasStepContent && (
                                            <EuiText
                                                size="m"
                                                css={stepDurationStyle}
                                            >
                                                {stepShowLabel}
                                            </EuiText>
                                        )}
                                    </EuiFlexItem>
                                    <EuiFlexItem
                                        grow={0}
                                        css={getStepToggleExpandStyle(
                                            hasStepContent,
                                        )}
                                    >
                                        {(isExpanded && <WfoChevronUp />) || (
                                            <WfoChevronDown />
                                        )}
                                    </EuiFlexItem>
                                </>
                            )}
                        </EuiFlexGroup>
                    </EuiFlexGroup>
                    {hasStepContent && isExpanded && (
                        <SurfEmailStepContent
                            customersWithEmails={uniqueCustomersWithEmails}
                        />
                    )}
                </EuiPanel>
            </div>
        );
    },
);

SurfEmailStep.displayName = 'WfoEmailStep';
