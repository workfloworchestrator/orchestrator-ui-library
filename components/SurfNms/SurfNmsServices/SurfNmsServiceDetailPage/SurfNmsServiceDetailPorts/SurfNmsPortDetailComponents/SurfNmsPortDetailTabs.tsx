import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiPanel, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';
import type { RenderableFieldValue } from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfRealTimePortPower,
    SurfRealTimePortStatus,
    SurfRealTimeSpeed,
} from '@/components';
import { PATH_NMS_CHASSIS } from '@/constants-surf';

import { getSurfNmsServicesPortStyles } from '../styles';

export type NmsPortDetail = {
    id: number;
    node?: string;
    interface?: string;
    physicalPort?: string;
    connector?: string;
    fiberType?: string;
    patch?: string;
    portSubscriptionId: string;
};

interface SurfNmsPortDetailTabsProps {
    ports: NmsPortDetail[];
}

export const SurfNmsServicePortTabs: FC<SurfNmsPortDetailTabsProps> = ({
    ports,
}) => {
    const t = useTranslations('nms.services.ports');
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    const [selectedPortId, setSelectedPortId] = useState<number>(
        ports.length ? ports[0].id : -1,
    );

    if (selectedPortId === -1) {
        return null;
    }

    const selectedPort = ports.find((port) => port.id === selectedPortId);
    if (!selectedPort) {
        return null;
    }

    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('status'),
            value: (
                <SurfRealTimePortStatus
                    subscriptionId={selectedPort.portSubscriptionId}
                    size="s"
                />
            ),
        },
        {
            field: t('power'),
            value: (
                <SurfRealTimePortPower
                    subscriptionId={selectedPort.portSubscriptionId}
                />
            ),
        },
        {
            field: t('traffic'),
            value: (
                <SurfRealTimeSpeed
                    shouldShowPortTab={false}
                    subscriptionId={selectedPort.portSubscriptionId}
                    size="s"
                />
            ),
        },
        {
            field: t('node'),
            value: (
                <Link href={`${PATH_NMS_CHASSIS}/${selectedPort.node}`}>
                    <p>{selectedPort.node}</p>
                </Link>
            ),
        },
        { field: t('interface'), value: selectedPort.interface },
        {
            field: t('physicalPort'),
            value: selectedPort.physicalPort,
        },
        { field: t('connector'), value: selectedPort.connector },
        { field: t('fiberType'), value: selectedPort.fiberType },
        { field: t('patch'), value: selectedPort.patch },
    ];

    return (
        <div css={tabContainerStyle}>
            <EuiTabs expand>
                {ports.map((port, index) => (
                    <EuiTab
                        css={euiTabStyle}
                        key={index}
                        onClick={() => setSelectedPortId(port.id)}
                        isSelected={port.id === selectedPortId}
                    >
                        {`Port ${index + 1}`}
                    </EuiTab>
                ))}
            </EuiTabs>
            <EuiPanel hasShadow={false} css={euiPanelStyle}>
                <EuiSpacer size="xs" />
                <SurfKeyValueProductBlockSection fieldValues={fieldValues} />
            </EuiPanel>
        </div>
    );
};
