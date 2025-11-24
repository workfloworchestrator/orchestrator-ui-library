import React, { FC } from 'react';

import { EuiSpacer } from '@elastic/eui';
import {
    WfoLoading,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfNmsPortDetailComponentRenderer } from './SurfNmsPortDetailComponents';
import { getSurfNmsServicesPortStyles } from './styles';
import { useNmsNestedPortComponents } from './useNestedPortComponents';

export type SurfNmsServiceDetailPortsProps = {
    subscriptionId: string;
};

export const SurfNmsServiceDetailPorts: FC<SurfNmsServiceDetailPortsProps> = ({
    subscriptionId,
}) => {
    const { portGroupStyle } = useWithOrchestratorTheme(
        getSurfNmsServicesPortStyles,
    );
    const { isLoading, nmsNestedPortComponent } =
        useNmsNestedPortComponents(subscriptionId);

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
