import React, { FC } from 'react';

import {
    OverrideValueRenderFunction,
    OverrideValueRenderProvider,
} from '@orchestrator-ui/orchestrator-ui-components';

export type WfoSubscriptionDetailFieldValueOverridesProps = {
    children: React.ReactNode;
};

export const WfoSubscriptionDetailFieldValueOverrides: FC<
    WfoSubscriptionDetailFieldValueOverridesProps
> = ({ children }) => {
    const overrideValueRender: OverrideValueRenderFunction = (key, value) => {
        switch (key) {
            case 'imsCircuitId':
                return (
                    <>
                        <h1>(+)</h1>
                        <div css={{ color: 'hotpink' }}>{value}</div>
                    </>
                );
        }
        return null;
    };

    return (
        <OverrideValueRenderProvider overrideValueRender={overrideValueRender}>
            {children}
        </OverrideValueRenderProvider>
    );
};
