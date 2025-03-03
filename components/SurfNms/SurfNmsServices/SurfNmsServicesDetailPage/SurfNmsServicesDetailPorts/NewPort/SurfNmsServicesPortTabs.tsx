import React, { FC, useState } from 'react';

import { EuiPanel, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';
import {
    RenderableFieldValue,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfKeyValueProductBlockSection } from '@/components';
import { NmsPort } from '@/rtk/endpoints/portsForService';

import { getSurfNmsServicesPortStyles } from './styles';

export type SurfNmsServicesPortTabsProps = {
    ports: NmsPort[];
};

// Input is multiple tabs, they will be named Port 1, Port 2
export const SurfNmsServicesPortTabs: FC<SurfNmsServicesPortTabsProps> = ({
    ports,
}) => {
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);

    const [selectedPort, setSelectedPort] = useState<NmsPort | null>(
        ports.length ? ports[0] : null,
    );

    // Todo: map SELECTED port to an array of field values
    const fieldValues: RenderableFieldValue[] = [
        {
            field: 'fiberType',
            value: selectedPort?.fiberType ?? 'not-found',
        },
        {
            field: 'testField2',
            value: 'testValue2',
        },
    ];

    console.log('PortTabs', { ports, selectedPort });

    return (
        <div css={tabContainerStyle}>
            <EuiTabs expand>
                {ports.map((port, index) => (
                    <EuiTab
                        css={euiTabStyle}
                        key={index}
                        onClick={() => setSelectedPort(port)}
                        isSelected={port === selectedPort} // todo verify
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
