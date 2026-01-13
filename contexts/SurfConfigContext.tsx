import React from 'react';
import { FC, ReactNode, createContext } from 'react';

import { SurfConfig } from '@/types';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    return { surfConfig: initialSurfConfig };
};

export const emptySurfConfig: SurfConfig = {
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    federationGraphqlEndpoint: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
    cimGraphqlEndpoint: '',
    nmsParserGraphqlEndpoint: '',
    grafanaBaseUrl: '',
    networkDashboardBaseUrl: '',
    sentry: {
        environment: '',
        dsn: '',
        traceSampleRate: '',
    },
    jiraAppBaseUrl: '',
    nmsApiBaseUrl: '',
    gnmiWebsocketUrl: '',
    gnmiBackendUrl: '',
    startWorkflowFilters: undefined,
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
