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
import { parseStringToEnum } from '@/utils';

export enum SentryEnvironment {
    development = 'development',
    production = 'production',
}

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

    const parsedSentryEnvironment = parseStringToEnum<SentryEnvironment>(
        environment,
        SentryEnvironment,
    );

    // Todo: update type of environment to be a enum
    const initializeSentry = () => {
        if (Sentry.getClient()) {
            // Only one instance of Sentry is allowed
            return;
        }

        if (parsedSentryEnvironment === null || !dsn) {
            console.warn(
                `Sentry is not initialized: environment="${environment}", dsn="${dsn}"`,
            );
            return;
        }

        Sentry.init({
            dsn,
            environment: parsedSentryEnvironment,
            integrations: [Sentry.replayIntegration()],
            replaysSessionSampleRate: 0.1,
            replaysOnErrorSampleRate: 1.0,
            tracesSampleRate: 1,
        });
    };

    useEffect(() => {
        initializeSentry();
    }, []);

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
