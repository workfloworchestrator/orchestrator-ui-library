import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import {
    EuiAvatar,
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiText,
} from '@elastic/eui';
import {
    WfoActualWork,
    WfoMalfunction,
    WfoPlannedWork,
    formatDate,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfImpactLevelBadge } from '@/components';
import { PATH_SERVICE_TICKETS } from '@/constants-surf';
import {
    NmsPlannedWork,
    PlannedWorkCategory,
} from '@/rtk/endpoints/nmsServicePlannedWork';
import { NmsWorkPeriod } from '@/types';

export const SurfNmsPlannedWorkCard = ({
    period,
    plannedWork,
}: {
    period: NmsWorkPeriod;
    plannedWork: NmsPlannedWork;
}) => {
    const t = useTranslations('nms.services.plannedWork');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const [plannedWorkType, jiraTicketId] = plannedWork.heading.split(' - ');
    const { PLANNEDWORK, MALFUNCTION } = PlannedWorkCategory;
    const { UPCOMING_WORK, PAST_WORK, ACTUAL_WORK } = NmsWorkPeriod;

    const CardAvatar = ({
        plannedWork,
        period,
    }: {
        plannedWork: NmsPlannedWork;
        period: NmsWorkPeriod;
    }) => {
        const { category, heading } = plannedWork;

        const avatarColor =
            category === PLANNEDWORK
                ? theme.colors.primary
                : theme.colors.danger;
        const finalColor =
            period === PAST_WORK ? theme.colors.darkestShade : avatarColor;

        const getIconType = () => {
            if (category === PLANNEDWORK && period === UPCOMING_WORK) {
                return (
                    <WfoPlannedWork color={finalColor} height={20} width={20} />
                );
            } else if (category === PLANNEDWORK) {
                return (
                    <WfoActualWork color={finalColor} height={20} width={20} />
                );
            } else if (category === MALFUNCTION) {
                return (
                    <WfoMalfunction color={finalColor} height={22} width={22} />
                );
            }
        };

        return (
            <EuiAvatar
                name={heading}
                size="l"
                iconType={getIconType}
                type="space"
                color={toSecondaryColor(finalColor)}
            />
        );
    };

    return (
        <EuiPanel
            css={{
                border:
                    period === ACTUAL_WORK
                        ? `solid 1px ${toSecondaryColor(theme.colors.danger)} `
                        : 'none',
            }}
            paddingSize="m"
            color="subdued"
        >
            <EuiFlexGroup alignItems={'center'}>
                <EuiFlexItem grow={false}>
                    <CardAvatar period={period} plannedWork={plannedWork} />
                </EuiFlexItem>
                <EuiFlexItem grow={2}>
                    <EuiText size="m">
                        <EuiFlexGroup alignItems="center" gutterSize="xs">
                            <b>{plannedWorkType}</b> -{' '}
                            <Link
                                css={{ marginRight: 16 }}
                                href={`${PATH_SERVICE_TICKETS}/${plannedWork.id}`}
                            >
                                {jiraTicketId}
                            </Link>
                        </EuiFlexGroup>
                    </EuiText>
                    <EuiText size="m">
                        <p>{plannedWork.titleEn}</p>
                    </EuiText>
                </EuiFlexItem>
                <EuiFlexItem grow={1}>
                    <EuiFlexGroup alignItems="center" gutterSize="s">
                        <div>
                            <h5>{t('impact')}:</h5>
                        </div>
                        <div>
                            <SurfImpactLevelBadge
                                impactedObjectImpact={plannedWork.impact}
                            />
                        </div>
                    </EuiFlexGroup>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiFlexGroup alignItems="center" gutterSize="s">
                        <EuiText size="m" css={{ minWidth: theme.base * 5.5 }}>
                            <h5>{t('startTime')}:</h5>
                        </EuiText>
                        <EuiText size="m">
                            {formatDate(plannedWork.startDate)}
                        </EuiText>
                    </EuiFlexGroup>
                    <EuiFlexGroup alignItems="center" gutterSize="s">
                        <EuiText size="m" css={{ minWidth: theme.base * 5.5 }}>
                            <h5>{t('endTime')}:</h5>
                        </EuiText>
                        <EuiText size="m">
                            {plannedWork.endDate
                                ? formatDate(plannedWork.endDate)
                                : '-'}
                        </EuiText>
                    </EuiFlexGroup>
                </EuiFlexItem>
            </EuiFlexGroup>
        </EuiPanel>
    );
};
