import React, { FC, ReactNode } from 'react';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import { useWithOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServicesPort } from '@/components';
import { getSurfNmsServicesPortStyles } from '@/components/SurfNms/SurfNmsServices/SurfNmsServicesDetailPage/SurfNmsServicesDetailPorts/styles';
import { NmsServiceProductBlock, ProductBlockName } from '@/types';

interface NmsServiceProductBlockProps {
    productBlock: NmsServiceProductBlock;
}

interface EsiWrapperProps {
    productBlockName: ProductBlockName;
    title: string;
    children: ReactNode;
}

const EsiWrapper: FC<EsiWrapperProps> = ({ title, children }) => {
    const { esiWrapperTitleStyles, esiWrapperStyles } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);
    return (
        <EuiPanel paddingSize="none" css={esiWrapperStyles}>
            <EuiPanel
                css={esiWrapperTitleStyles}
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

// Todo: this component is replaced with: SurfNmsPortSubscription
export const SurfNmsServicesPortGroup: FC<NmsServiceProductBlockProps> = ({
    productBlock,
}) => {
    const { servicePortGroupStyle, nonWrapperStyles } =
        useWithOrchestratorTheme(getSurfNmsServicesPortStyles);
    const { title, productBlockName, children } = productBlock;

    const servicesPorts = (
        <EuiFlexGroup gutterSize="s" css={servicePortGroupStyle}>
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
