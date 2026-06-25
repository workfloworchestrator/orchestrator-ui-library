import React from 'react';
import { FC, ReactNode, createContext } from 'react';

import { SurfConfig } from '@/types';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    return { surfConfig: initialSurfConfig };
};

export const emptySurfConfig: SurfConfig = {
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
    cimGraphqlEndpoint: '',
    cimWebsocketEndpoint: '',
    nmsApiGraphqlEndpoint: '',
    grafanaBaseUrl: '',
    networkDashboardBaseUrl: '',
    sentry: {
        environment: '',
        dsn: '',
        traceSampleRate: '',
    },
    jiraAppBaseUrl: '',
    gnmiWebsocketUrl: '',
    gnmiBackendUrl: '',
};

export const SurfConfigContext = createContext<SurfConfig>(emptySurfConfig);

export type SurfConfigProviderProps = {
    initialOrchestratorConfig: SurfConfig | null;
    children: ReactNode;
};

export const SurfConfigProvider: FC<SurfConfigProviderProps> = ({
    initialOrchestratorConfig,
    children,
}) => {
    const { surfConfig } = useSurfConfig(
        initialOrchestratorConfig ?? emptySurfConfig,
    );

    return (
        <SurfConfigContext.Provider value={surfConfig}>
            {children}
        </SurfConfigContext.Provider>
    );
};
