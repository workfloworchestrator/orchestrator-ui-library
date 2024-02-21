import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import { ApiClientContextProvider } from '@orchestrator-ui/orchestrator-ui-components';
import { useSessionWithToken } from '@orchestrator-ui/orchestrator-ui-components';

import { CimApiClient, getCimApiClient } from '@/api';
import { SurfConfigContext } from '@/contexts/SurfConfigContext';

export interface SurfApiContext {
    cimApiClient: CimApiClient;
}

export const SurfApiClientContext = createContext<SurfApiContext>({
    cimApiClient: getCimApiClient(''),
});

export type ApiClientContextProviderProps = {
    children: ReactNode;
};

export const SurfApiClientContextProvider = ({
    children,
}: ApiClientContextProviderProps) => {
    const { cimApiBaseUrl } = useContext(SurfConfigContext);
    const { session } = useSessionWithToken();
    const accessToken = session?.accessToken;
    const cimApiClient = getCimApiClient(cimApiBaseUrl, accessToken);

    return (
        <SurfApiClientContext.Provider value={{ cimApiClient: cimApiClient }}>
            <ApiClientContextProvider>{children}</ApiClientContextProvider>
        </SurfApiClientContext.Provider>
    );
};
