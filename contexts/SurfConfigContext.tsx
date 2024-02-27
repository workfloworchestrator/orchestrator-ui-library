import React, { useState } from 'react';
import { FC, ReactNode, createContext } from 'react';

import { useQueryWithFetch } from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_APP_SETTINGS_ENDPOINT } from '@/constants-surf';
import { CimAppSettings, ImpactNotificationLevel } from '@/types';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    const [surfConfig, setSurfConfig] = useState(initialSurfConfig);

    //TODO: Refactor to RTK
    useQueryWithFetch<CimAppSettings, Record<string, never>>(
        surfConfig.cimApiBaseUrl + CIM_APP_SETTINGS_ENDPOINT,
        {},
        'cimDefaultSendingLevel',
        {
            onSuccess: (data) => {
                setSurfConfig((prev) => ({
                    ...prev,
                    cimDefaultSendingLevel: data.default_sending_level,
                }));
            },
        }
    );

    return {
        surfConfig,
    };
};

export type SurfConfig = {
    cimDefaultSendingLevel: ImpactNotificationLevel;
    cimApiBaseUrl: string;
    imsBaseUrl: string;
    openPolicyAgent: {
        publicBundleUrl: string;
        clientId: string;
    };
};

export const SurfConfigContext = createContext<SurfConfig>({
    cimDefaultSendingLevel: ImpactNotificationLevel.NEVER,
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
});

export type SuftConfigProviderProps = {
    initialOrchestratorConfig: SurfConfig;
    children: ReactNode;
};

export const SurfConfigProvider: FC<SuftConfigProviderProps> = ({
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
