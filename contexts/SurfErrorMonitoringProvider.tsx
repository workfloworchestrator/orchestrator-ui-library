import React, {
    FC,
    ReactNode,
    createContext,
    useContext,
    useEffect,
} from 'react';

import { captureException, captureMessage } from '@sentry/core';
import * as Sentry from '@sentry/nextjs';

import { SurfConfigContext } from '@/contexts/SurfConfigContext';

export type SurfErrorMonitoring = {
    reportError: (error: Error | string) => void;
    reportMessage: (message: string) => void;
};

const emptySurfErrorMonitoring: SurfErrorMonitoring = {
    reportError: () => {},
    reportMessage: () => {},
};

export const SurfErrorMonitoringContext = createContext<SurfErrorMonitoring>(
    emptySurfErrorMonitoring,
);

export type SurfErrorMonitoringProviderProps = {
    children: ReactNode;
};

export const SurfErrorMonitoringProvider: FC<
    SurfErrorMonitoringProviderProps
> = ({ children }) => {
    const { sentry } = useContext(SurfConfigContext);
    const { environment, dsn } = sentry;

    // Todo: update type of environment to be a enum
    const initializeSentry = () => {
        if (Sentry.getClient()) {
            // Only one instance of Sentry is allowed
            return;
        }

        if (
            environment !== 'development' &&
            environment !== 'production' &&
            !dsn
        ) {
            console.warn(
                `Sentry is not initialized: environment="${environment}", dsn="${dsn}"`,
            );
            return;
        }

        // eslint-disable-next-line no-console
        console.log('Initializing Sentry, here is the surfConfig', sentry);
        Sentry.init({
            environment,
            dsn,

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
            // Todo: remove before closing ticket https://github.com/workfloworchestrator/orchestrator-ui-library/issues/692
            debug: true,
        });
    };

    useEffect(() => {
        initializeSentry();
    }, []); // todo: add surfConfig to dependency array

    const someVariableName: SurfErrorMonitoring = {
        reportError: (error) =>
            captureException(
                typeof error === 'string' ? new Error(error) : error,
            ),
        reportMessage: (message) => captureMessage(message),
    };

    return (
        <SurfErrorMonitoringContext.Provider value={someVariableName}>
            {children}
        </SurfErrorMonitoringContext.Provider>
    );
};
