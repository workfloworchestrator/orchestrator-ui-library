import React, { FC, ReactNode, useContext, useEffect } from 'react';

import {
    WfoErrorMonitoring,
    WfoErrorMonitoringProvider,
} from '@orchestrator-ui/orchestrator-ui-components';
import { captureException, captureMessage } from '@sentry/core';
import * as Sentry from '@sentry/nextjs';

import { SurfConfigContext } from '@/contexts/SurfConfigContext';
import { parseStringToEnum } from '@/utils';

export enum SentryEnvironment {
    development = 'development',
    production = 'production',
}

export type SurfErrorMonitoringProviderProps = {
    children: ReactNode;
};

export const SurfErrorMonitoringProvider: FC<
    SurfErrorMonitoringProviderProps
> = ({ children }) => {
    const { sentry } = useContext(SurfConfigContext);
    const { environment, dsn, traceSampleRate } = sentry;

    const parsedSentryEnvironment = parseStringToEnum<SentryEnvironment>(
        environment,
        SentryEnvironment,
    );

    const parsedTraceSampleRate = parseFloat(traceSampleRate);

    const initializeSentry = () => {
        if (Sentry.getClient()) {
            // Only one instance of Sentry is allowed
            return;
        }

        if (
            parsedSentryEnvironment === null ||
            !dsn ||
            isNaN(parsedTraceSampleRate)
        ) {
            console.warn(
                `Sentry is not initialized: environment="${environment}", dsn="${dsn}", traceSampleRate="${traceSampleRate}"`,
            );
            return;
        }

        Sentry.init({
            dsn,
            environment: parsedSentryEnvironment,
            integrations: [Sentry.replayIntegration()],
            replaysSessionSampleRate: 0.1,
            replaysOnErrorSampleRate: 1.0,
            tracesSampleRate: parsedTraceSampleRate,
        });
    };

    useEffect(() => {
        initializeSentry();
    }, []);

    const wfoErrorMonitoring: WfoErrorMonitoring = {
        reportError: (error) =>
            captureException(
                typeof error === 'string' ? new Error(error) : error,
            ),
        reportMessage: (message) => captureMessage(message),
    };

    return (
        <WfoErrorMonitoringProvider errorMonitoringHandler={wfoErrorMonitoring}>
            {children}
        </WfoErrorMonitoringProvider>
    );
};
