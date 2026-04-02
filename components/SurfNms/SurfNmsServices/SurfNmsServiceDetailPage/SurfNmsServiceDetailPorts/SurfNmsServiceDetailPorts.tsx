import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import type { NmsNestedProductBlock } from '@/components/SurfNms/SurfNmsServices/SurfNmsServiceDetailPage/SurfNmsServiceDetailPorts/types';

import { SurfNmsPortDetailComponentRenderer } from './SurfNmsPortDetailComponents';
import { getSurfNmsServicesPortStyles } from './styles';
import { useNmsNestedPortComponentFromProductBlock } from './useNestedPortComponents';

export type SurfNmsServiceDetailPortsProps = {
    nmsNestedProductBlock: NmsNestedProductBlock | undefined;
    isLoading: boolean;
};

export const SurfNmsServiceDetailPorts: FC<SurfNmsServiceDetailPortsProps> = ({
    nmsNestedProductBlock,
    isLoading,
}) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );
    const { nmsNestedPortComponent } =
        useNmsNestedPortComponentFromProductBlock(nmsNestedProductBlock);

    if (isLoading) {
        return <WfoLoading />;
    }

    if (!nmsNestedPortComponent) {
        return <div>No port detail data found</div>;
    }

    return (
        <>
            <EuiSpacer size="m" />
            <div css={portGroupStyle}>
                <SurfNmsPortDetailComponentRenderer
                    nmsNestedPortComponent={nmsNestedPortComponent}
                />
            </div>
        </>
    );
};
