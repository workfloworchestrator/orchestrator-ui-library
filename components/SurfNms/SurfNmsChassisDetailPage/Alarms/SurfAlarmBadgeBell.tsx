import React from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexItem, EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import {
    WfoBell,
    WfoCheckmarkCircleFill,
    WfoExclamationTriangle,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getAlarmStyles } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/styles';
import { nonSevereLevels } from '@/components/SurfNms/SurfNmsChassisDetailPage/Alarms/utils';
import { ZabbixAlarmsColumns } from '@/types';
import { getColorForState } from '@/utils';

export interface SurfAlarmBadgeBellProps {
    alarm: ZabbixAlarmsColumns | undefined;
    isLoading?: boolean;
    hasExtraIcon?: boolean;
}

export const SurfAlarmBadgeBell = ({
    alarm,
    isLoading,
    hasExtraIcon,
}: SurfAlarmBadgeBellProps) => {
    const t = useTranslations('nms.chassis.detail.alarms');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const { zabbixAlarmColorMappings, alarmIcon, extraIconStyles } =
        getAlarmStyles(theme);

    if (isLoading) return <EuiLoadingSpinner />;
    if (!alarm) return <></>;

    const { alarmSeverity, acknowledged } = alarm;
    if (nonSevereLevels.includes(alarmSeverity)) return <></>;

    const severityTranslated = t(
        `severityLevels.${alarmSeverity.toLowerCase()}`,
    );
    const acknowledgedTranslated = acknowledged ? t('yes') : t('no');
    const color = getColorForState(zabbixAlarmColorMappings, alarmSeverity);

    const ExtraIcon = () => {
        return acknowledged ? (
            <WfoCheckmarkCircleFill
                color={theme.colors.primary}
                height={18}
                width={18}
            />
        ) : (
            <WfoExclamationTriangle
                color={theme.colors.danger}
                height={18}
                width={18}
            />
        );
    };

    const AlarmToolTipContent = () => {
        return (
            <div>
                <span>
                    {`${t('severity')}: `}
                    <b>{severityTranslated}</b>
                </span>
                <hr css={{ marginBlock: theme.size.xs }} />
                <span>
                    {`${t('acknowledged')}: `}
                    <b>{acknowledgedTranslated}</b>
                </span>
            </div>
        );
    };

    return (
        <EuiToolTip content={<AlarmToolTipContent />}>
            <EuiFlexItem
                css={{
                    flexDirection: 'row',
                    transform: hasExtraIcon ? 'translateY(3px)' : 'none',
                }}
                grow={0}
            >
                <div
                    css={[
                        { ...alarmIcon },
                        {
                            backgroundColor: toSecondaryColor(color),
                            color: color,
                            opacity: acknowledged && hasExtraIcon ? 0.5 : 1,
                        },
                    ]}
                >
                    <WfoBell width={18} height={18} color={color} />
                </div>
                {hasExtraIcon && (
                    <div css={extraIconStyles}>{<ExtraIcon />}</div>
                )}
            </EuiFlexItem>
        </EuiToolTip>
    );
};
