import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import {SurfConfigContext} from "@/contexts/SurfConfigContext";
import {OrchestratorConfigContext} from "@orchestrator-ui/orchestrator-ui-components";
import {ApiClient, getApiClient, useSessionWithToken} from "@orchestrator-ui/orchestrator-ui-components";

export interface SurfApiContext {
    apiClient: ApiClient;
    cimApiClient: ApiClient;
}

export const SurfApiClientContext = createContext<SurfApiContext>({
    apiClient: getApiClient(''),
    cimApiClient: getApiClient(''),
});

export type ApiClientContextProviderProps = {
    children: ReactNode;
};

export const SurfApiClientContextProvider = ({
    children,
}: ApiClientContextProviderProps) => {
    const {cimApiBaseUrl} = useContext(SurfConfigContext);
    const {orchestratorApiBaseUrl} = useContext(OrchestratorConfigContext);
    const { session } = useSessionWithToken();
    const accessToken = session?.accessToken;
    const apiClient = getApiClient(orchestratorApiBaseUrl, accessToken);
    const cimApiClient = getApiClient(cimApiBaseUrl, accessToken);

    return (
        <SurfApiClientContext.Provider value={{ apiClient: apiClient, cimApiClient: cimApiClient }}>
            {children}
        </SurfApiClientContext.Provider>
    );
};
