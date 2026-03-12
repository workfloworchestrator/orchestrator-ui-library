import React, { FC, useEffect, useState } from 'react';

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

const isPrimitiveTrafficValue = (value: unknown): value is string | number =>
    typeof value === 'string' || typeof value === 'number';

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
    const [latestAdmin, setLatestAdmin] = useState<NmsServiceStatus>(
        NmsServiceStatus.NOT_AVAILABLE,
    );
    const [latestOper, setLatestOper] = useState<NmsServiceStatus>(
        NmsServiceStatus.NOT_AVAILABLE,
    );
    const [latestTxPower, setLatestTxPower] = useState<number | undefined>(
        undefined,
    );
    const [latestRxPower, setLatestRxPower] = useState<number | undefined>(
        undefined,
    );
    const [latestInTraffic, setLatestInTraffic] = useState<
        string | number | undefined
    >(undefined);
    const [latestOutTraffic, setLatestOutTraffic] = useState<
        string | number | undefined
    >(undefined);

    const t = useTranslations('nms.chassis.detail.ports');
    const { theme, toSecondaryColor } = useOrchestratorTheme();
    const {
        metricBadgeContainerStyle,
        metricBadgeStyle,
        metricBadgeValueStyle,
    } = getStyles();
    const isAeInterface = interfaceName.toLowerCase().startsWith('ae');

    useEffect(() => {
        if (adminStatus !== NmsServiceStatus.NOT_AVAILABLE) {
            setLatestAdmin(adminStatus);
        }
        if (operationalStatus !== NmsServiceStatus.NOT_AVAILABLE) {
            setLatestOper(operationalStatus);
        }
        if (txPower !== undefined) {
            setLatestTxPower(txPower);
        }
        if (rxPower !== undefined) {
            setLatestRxPower(rxPower);
        }
        if (isPrimitiveTrafficValue(inTraffic)) {
            setLatestInTraffic(inTraffic);
        }
        if (isPrimitiveTrafficValue(outTraffic)) {
            setLatestOutTraffic(outTraffic);
        }
    }, [
        adminStatus,
        inTraffic,
        operationalStatus,
        outTraffic,
        rxPower,
        txPower,
    ]);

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
            {renderBadge(latestAdmin, 'adminStatus')}
            {renderBadge(latestOper, 'operationalStatus')}
            {!isAeInterface && renderPowerBadge(latestTxPower, 'txPower')}
            {!isAeInterface && renderPowerBadge(latestRxPower, 'rxPower')}
            {renderTrafficBadge(latestInTraffic, 'inTraffic')}
            {renderTrafficBadge(latestOutTraffic, 'outTraffic')}
        </EuiFlexGroup>
    );
};
