import React, { useState } from 'react';
import { FC, ReactNode, createContext } from 'react';

import { SurfConfig } from '@/types';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    const [surfConfig] = useState(initialSurfConfig);

    return {
        surfConfig,
    };
};

export const SurfConfigContext = createContext<SurfConfig>({
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
    cimGraphqlEndpoint: '',
    grafanaBaseUrl: '',
    networkDashboardBaseUrl: '',
});

export type SurfConfigProviderProps = {
    initialOrchestratorConfig: SurfConfig;
    children: ReactNode;
};

export const SurfConfigProvider: FC<SurfConfigProviderProps> = ({
    initialOrchestratorConfig,
    children,
}) => {
    const { surfConfig } = useSurfConfig(initialOrchestratorConfig);

    return (
        <SurfConfigContext.Provider value={surfConfig}>
            {children}
        </SurfConfigContext.Provider>
    );
};
