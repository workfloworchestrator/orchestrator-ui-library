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
            integrations: [Sentry.replayIntegration()],
            tracesSampleRate: 1,
            replaysSessionSampleRate: 0.1,
            replaysOnErrorSampleRate: 1.0,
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
