import React, { FC } from 'react';

import {
    OverrideValueRenderFunction,
    OverrideValueRenderProvider,
} from '@orchestrator-ui/orchestrator-ui-components';

import { WfoIpamData } from '@/components/WfoSubscriptionDetail/WfoIpamData';

export type WfoSubscriptionDetailFieldValueOverridesProps = {
    children: React.ReactNode;
};

export const WfoSubscriptionDetailFieldValueOverrides: FC<
    WfoSubscriptionDetailFieldValueOverridesProps
> = ({ children }) => {
    const overrideValueRender: OverrideValueRenderFunction = (key, value) => {
        switch (key) {
            case 'nodeIpv4IpamId':
            case 'nodeIpv6IpamId':
                return <WfoIpamData key={key} value={value} />;

            default:
                return null;
        }
    };

    return (
        <OverrideValueRenderProvider overrideValueRender={overrideValueRender}>
            {children}
        </OverrideValueRenderProvider>
    );
};
