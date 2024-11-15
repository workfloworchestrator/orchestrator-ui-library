import React, { useEffect, useState } from 'react';
import { FC, ReactNode, createContext } from 'react';

import * as Sentry from '@sentry/nextjs';

import { SurfConfig } from '@/types';

export const useSurfConfig = (initialSurfConfig: SurfConfig) => {
    const [surfConfig] = useState(initialSurfConfig);

    return {
        surfConfig,
    };
};

const emptySurfConfig: SurfConfig = {
    cimApiBaseUrl: '',
    imsBaseUrl: '',
    federationGraphqlEndpoint: '',
    openPolicyAgent: {
        publicBundleUrl: '',
        clientId: '',
    },
    cimGraphqlEndpoint: '',
    grafanaBaseUrl: '',
    networkDashboardBaseUrl: '',
    jiraAppBaseUrl: '',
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

    // Todo: Move to its own file -- SURF Config is needed using a hook
    // Todo: Conditionally initialize Sentry (NOT on local dev / Okteto
    useEffect(() => {
        // eslint-disable-next-line no-console
        console.log('Initializing Sentry, here is the surfConfig', surfConfig);
        Sentry.init({
            // Todo: use value from surfConfig which is eventually from environment variable
            environment: 'development',

            dsn: 'https://eea0243f56039025858f12f2462dc34a@sentry.automation.surf.net/19',

            // Add optional integrations for additional features
            integrations: [Sentry.replayIntegration()],

            // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
            tracesSampleRate: 1,

            // Define how likely Replay events are sampled.
            // This sets the sample rate to be 10%. You may want this to be 100% while
            // in development and sample at a lower rate in production
            replaysSessionSampleRate: 0.1,

            // Define how likely Replay events are sampled when an error occurs.
            replaysOnErrorSampleRate: 1.0,

            // Setting this option to true will print useful information to the console while you're setting up Sentry.
            debug: true,
        });
    }, []);

    return (
        <SurfConfigContext.Provider value={surfConfig}>
            {children}
        </SurfConfigContext.Provider>
    );
};
