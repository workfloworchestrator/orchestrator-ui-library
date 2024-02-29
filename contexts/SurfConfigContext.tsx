import React, { useState } from 'react';
import { FC, ReactNode, createContext } from 'react';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    const [surfConfig] = useState(initialSurfConfig);

    return {
        surfConfig,
    };
};

export type SurfConfig = {
    cimApiBaseUrl: string;
    imsBaseUrl: string;
    openPolicyAgent: {
        publicBundleUrl: string;
        clientId: string;
    };
};

export const SurfConfigContext = createContext<SurfConfig>({
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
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
