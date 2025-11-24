import React, { FC, ReactNode } from 'react';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { NmsServiceProductBlock, ProductBlockName } from '@/types';

import { getSurfNmsServicesPortStyles } from '../styles';
import { SurfNmsServicesPort } from './SurfNmsServicesPort';

interface NmsServiceProductBlockProps {
    productBlock: NmsServiceProductBlock;
}

interface EsiWrapperProps {
    productBlockName: ProductBlockName;
    title: string;
    children: ReactNode;
}

const EsiWrapper: FC<EsiWrapperProps> = ({ title, children }) => {
    const { containerWrapperTitleStyles, containerWrapperStyles } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);
    return (
        <EuiPanel paddingSize="none" css={containerWrapperStyles}>
            <EuiPanel
                css={containerWrapperTitleStyles}
                paddingSize="s"
                hasShadow={false}
            >
                <EuiText>
                    <h4>{title}</h4>
                </EuiText>
            </EuiPanel>
            <EuiSpacer size={'s'} />
            {children}
        </EuiPanel>
    );
};

export const SurfNmsServicesPortGroup: FC<NmsServiceProductBlockProps> = ({
    productBlock,
}) => {
    const { containerGroupStyle, nonWrapperStyles } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );
    const { title, productBlockName, children } = productBlock;

    const servicesPorts = (
        <EuiFlexGroup gutterSize="s" css={containerGroupStyle}>
            {children.map((child: NmsServiceProductBlock) => (
                <EuiFlexItem key={child.id}>
                    <SurfNmsServicesPort key={child.id} productBlock={child} />
                </EuiFlexItem>
            ))}
        </EuiFlexGroup>
    );

    return (
        <div css={{ gridColumnStart: `span ${children.length}` }}>
            {productBlockName === ProductBlockName.ESI ? (
                <EsiWrapper productBlockName={productBlockName} title={title}>
                    {servicesPorts}
                </EsiWrapper>
            ) : (
                <div css={nonWrapperStyles}>{servicesPorts}</div>
            )}
        </div>
    );
};
