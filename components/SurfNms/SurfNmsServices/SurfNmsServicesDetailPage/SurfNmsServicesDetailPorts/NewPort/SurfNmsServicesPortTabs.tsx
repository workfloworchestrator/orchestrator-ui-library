import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiPanel, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';
import {
    RenderableFieldValue,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsServiceStatusBadge,
} from '@/components';
import { NestedStructure } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/mapFlatStructureToNestedStructure';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { NmsPort } from '@/rtk/endpoints/portsForService';
import { NmsServiceStatus } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';

export type SurfNmsServicesPortTabsProps = {
    ports: NestedStructure<NmsPort>[];
};

// Input is multiple tabs, they will be named Port 1, Port 2
export const SurfNmsServicesPortTabs: FC<SurfNmsServicesPortTabsProps> = ({
    ports,
}) => {
    const t = useTranslations('nms.services.ports');
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    const [selectedPortId, setSelectedPortId] = useState<number>(
        ports.length ? ports[0].id : -1,
    );

    // Todo: map SELECTED port to an array of field values

    if (selectedPortId === -1) {
        return null;
    }

    // Todo move to new file

    const selectedPort = ports.find((port) => port.id === selectedPortId);

    if (!selectedPort) {
        return null;
    }

    const fieldValues: RenderableFieldValue[] = [
        {
            field: t('status'),
            value: (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            ),
        },
        {
            field: t('node'),
            value: (
                <Link href={`${PATH_NMS_CHASSIS}/${selectedPort.nodeName}`}>
                    <p>{selectedPort.nodeName}</p>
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
            <EuiPanel hasShadow={false} hasBorder={true} css={euiPanelStyle}>
                <EuiSpacer size="xs" />
                <SurfKeyValueProductBlockSection fieldValues={fieldValues} />
            </EuiPanel>
        </div>
    );
};
