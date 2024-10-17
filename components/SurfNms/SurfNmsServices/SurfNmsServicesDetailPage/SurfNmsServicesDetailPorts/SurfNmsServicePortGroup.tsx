import React, { FC, ReactNode } from 'react';

import {
    EuiFlexGroup,
    EuiFlexItem,
    EuiPanel,
    EuiSpacer,
    EuiText,
} from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsServicePort } from '@/components';
import { NmsServiceProductBlock, ProductBlockName } from '@/types';

interface NmsServiceProductBlockProps {
    productBlock: NmsServiceProductBlock;
}

interface EsiWrapperProps {
    productBlockName: ProductBlockName;
    title: string;
    children: ReactNode;
}

const EsiWrapper: FC<EsiWrapperProps> = ({
    productBlockName,
    title,
    children,
}) => {
    const { theme, toSecondaryColor } = useOrchestratorTheme();

    if (productBlockName === ProductBlockName.ESI) {
        return (
            <EuiPanel paddingSize="none">
                <EuiPanel
                    borderRadius="none"
                    css={{
                        backgroundColor: toSecondaryColor(theme.colors.primary),
                        textAlign: 'center',
                    }}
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
    } else {
        return <div css={{ paddingTop: theme.size.xxxl }}>{children}</div>;
    }
};

export const SurfNmsServicePortGroup: FC<NmsServiceProductBlockProps> = ({
    productBlock,
}) => {
    const { theme } = useOrchestratorTheme();
    const { title, productBlockName, children } = productBlock;

    return (
        <EuiFlexItem grow={false}>
            <EsiWrapper productBlockName={productBlockName} title={title}>
                <EuiFlexGroup
                    gutterSize="s"
                    css={{ paddingInline: theme.size.s }}
                >
                    {children.map((child: NmsServiceProductBlock) => (
                        <SurfNmsServicePort
                            key={child.id}
                            productBlock={child}
                        />
                    ))}
                </EuiFlexGroup>
            </EsiWrapper>
        </EuiFlexItem>
    );
};
