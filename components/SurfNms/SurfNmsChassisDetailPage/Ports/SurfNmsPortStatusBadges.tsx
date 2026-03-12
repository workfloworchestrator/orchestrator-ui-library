import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFlexGroup, EuiLoadingSpinner, EuiToolTip } from '@elastic/eui';
import {
    WfoBadge,
    useOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServiceStatusBadge } from '@/components';
import { NmsServiceStatus } from '@/types';

import { getStyles } from './styles';
import { formatTrafficBadgeValue, formatTrafficTooltipValue } from './utils';

type PortStatusBadgesProps = {
    interfaceName: string;
    adminStatus: NmsServiceStatus;
    operationalStatus: NmsServiceStatus;
    txPower?: number;
    rxPower?: number;
    inTraffic?: string | number;
    outTraffic?: string | number;
    statusesLoading: boolean;
    powerLoading: boolean;
    trafficLoading: boolean;
};

export const SurfNmsPortStatusBadges: FC<PortStatusBadgesProps> = ({
    interfaceName,
    adminStatus,
    operationalStatus,
    txPower,
    rxPower,
    inTraffic,
    outTraffic,
    statusesLoading,
    powerLoading,
    trafficLoading,
}) => {
    const t = useTranslations('nms.chassis.detail.ports');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const {
        metricBadgeContainerStyle,
        metricBadgeStyle,
        metricBadgeValueStyle,
    } = getStyles();
    const isAeInterface = interfaceName.toLowerCase().startsWith('ae');

    const formatPowerBadgeValue = (value?: number) =>
        value === undefined ? NmsServiceStatus.NOT_AVAILABLE : value.toFixed(1);

    const formatPowerTooltipValue = (value?: number) =>
        value === undefined ? NmsServiceStatus.NOT_AVAILABLE : `${value} dBm`;

    const renderBadge = (status: NmsServiceStatus, label: string) =>
        statusesLoading && status === NmsServiceStatus.NOT_AVAILABLE ? (
            <EuiLoadingSpinner />
        ) : (
            <EuiToolTip content={`${t(label)}: ${status}`}>
                <SurfNmsServiceStatusBadge serviceStatus={status} />
            </EuiToolTip>
        );

    const renderPowerBadge = (value: number | undefined, label: string) =>
        powerLoading && value === undefined ? (
            <span style={metricBadgeContainerStyle}>
                <EuiLoadingSpinner />
            </span>
        ) : (
            <span style={metricBadgeContainerStyle}>
                <EuiToolTip
                    content={`${t(label)}: ${formatPowerTooltipValue(value)}`}
                >
                    <WfoBadge
                        textColor={theme.colors.text}
                        color={toSecondaryColor(theme.colors.warning)}
                        style={metricBadgeStyle}
                    >
                        <span style={metricBadgeValueStyle}>
                            {formatPowerBadgeValue(value)}
                        </span>
                    </WfoBadge>
                </EuiToolTip>
            </span>
        );

    const renderTrafficBadge = (
        value: string | number | undefined,
        label: string,
    ) => {
        const badgeValue = formatTrafficBadgeValue(value);
        const tooltipValue = formatTrafficTooltipValue(value);

        return trafficLoading && value === undefined ? (
            <span style={metricBadgeContainerStyle}>
                <EuiLoadingSpinner />
            </span>
        ) : (
            <span style={metricBadgeContainerStyle}>
                <EuiToolTip content={`${t(label)}: ${tooltipValue}`}>
                    <WfoBadge
                        textColor={theme.colors.text}
                        color={theme.colors.backgroundLightPrimary}
                        style={metricBadgeStyle}
                    >
                        <span style={metricBadgeValueStyle}>{badgeValue}</span>
                    </WfoBadge>
                </EuiToolTip>
            </span>
        );
    };

    return (
        <EuiFlexGroup gutterSize="xs" responsive={false}>
            {renderBadge(adminStatus, 'adminStatus')}
            {renderBadge(operationalStatus, 'operationalStatus')}
            {!isAeInterface && renderPowerBadge(txPower, 'txPower')}
            {!isAeInterface && renderPowerBadge(rxPower, 'rxPower')}
            {renderTrafficBadge(inTraffic, 'inTraffic')}
            {renderTrafficBadge(outTraffic, 'outTraffic')}
        </EuiFlexGroup>
    );
};
