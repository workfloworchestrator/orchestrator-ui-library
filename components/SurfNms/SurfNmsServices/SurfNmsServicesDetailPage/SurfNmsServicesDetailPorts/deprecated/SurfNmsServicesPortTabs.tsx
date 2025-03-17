import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

import { EuiPanel, EuiSpacer, EuiTab, EuiTabs } from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import {
    SurfKeyValueProductBlockSection,
    SurfNmsServiceStatusBadge,
    getNmsFieldValue,
    isPort,
} from '@/components';
import { PATH_NMS_CHASSIS } from '@/constants-surf';
import { NmsServiceProductBlock, NmsServiceStatus } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';

interface SurfNmsServicePortTabsProps {
    productBlocks: NmsServiceProductBlock[];
}

interface SurfNmsNodeFieldLinkProps {
    node: NmsServiceProductBlock;
}

// Todo: Deprecated, replaced with ./NewPort/SurfNmsServicesPortTabs
export const SurfNmsServicesPortTabs: FC<SurfNmsServicePortTabsProps> = ({
    productBlocks,
}) => {
    const t = useTranslations('nms.services.ports');
    const { euiTabStyle, euiPanelStyle, tabContainerStyle } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);
    const [selectedProductBlockIndex, setSelectedProductBlockIndex] =
        useState<number>(0);
    const selectedProductBlock = productBlocks[selectedProductBlockIndex];
    const port = isPort(selectedProductBlock)
        ? selectedProductBlock
        : selectedProductBlock.children[0];
    const node = selectedProductBlock.children[0];

    const onSelectedTabChanged = (id: number) => {
        setSelectedProductBlockIndex(id);
    };

    const NmsNodeFieldLink: FC<SurfNmsNodeFieldLinkProps> = ({ node }) => {
        const nodeName = getNmsFieldValue(node, 'nsoDeviceId');
        return (
            <>
                <Link href={`${PATH_NMS_CHASSIS}/${nodeName}`}>
                    <p>{nodeName}</p>
                </Link>
            </>
        );
    };

    const fieldValues = [
        {
            field: t('status'),
            value: (
                <SurfNmsServiceStatusBadge
                    serviceStatus={NmsServiceStatus.NOT_AVAILABLE}
                />
            ),
        },
        { field: t('node'), value: <NmsNodeFieldLink node={node} /> },
        { field: t('interface'), value: getNmsFieldValue(port, 'interface') },
        {
            field: t('physicalPort'),
            value: getNmsFieldValue(port, 'physicalPort'),
        },
        { field: t('connector'), value: getNmsFieldValue(port, 'connector') },
        { field: t('fiberType'), value: getNmsFieldValue(port, 'fiberType') },
        { field: t('patch'), value: getNmsFieldValue(port, 'patch') },
    ];

    const tabs = productBlocks.map((_, index) => {
        return { id: index, name: `Port ${index + 1}` };
    });
    return (
        <div css={tabContainerStyle}>
            <EuiTabs expand>
                {tabs.map((tab, index) => (
                    <EuiTab
                        css={euiTabStyle}
                        key={index}
                        onClick={() => onSelectedTabChanged(tab.id)}
                        isSelected={tab.id === selectedProductBlockIndex}
                    >
                        {tab.name}
                    </EuiTab>
                ))}
            </EuiTabs>
            <EuiPanel hasShadow={false} hasBorder={false} css={euiPanelStyle}>
                <EuiSpacer size="xs" />
                <SurfKeyValueProductBlockSection fieldValues={fieldValues} />
            </EuiPanel>
        </div>
    );
};
