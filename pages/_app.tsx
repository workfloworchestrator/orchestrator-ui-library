import React, { useEffect, useState } from 'react';

import { SessionProvider } from 'next-auth/react';
import { NextAdapter } from 'next-query-params';
import App, { AppContext, AppInitialProps, AppProps } from 'next/app';
import Head from 'next/head';
import { QueryParamProvider } from 'use-query-params';

import { EuiProvider, EuiThemeColorMode } from '@elastic/eui';
import { EuiThemeAmsterdam } from '@elastic/eui';
import {
    ColorModes,
    ConfirmationDialogContextWrapper,
    OrchestratorComponentOverride,
    OrchestratorConfig,
    OrchestratorConfigProvider,
    StoreProvider,
    WfoErrorBoundary,
    WfoToastsList,
    defaultOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getAppLogo } from '@/components/AppLogo/AppLogo';
import { surfPydanticFormComponentMatcherExtender } from '@/components/PydanticFormFields';
import { SurfAuthWithPolicy } from '@/components/SurfAuthWithPolicy/SurfAuthWithPolicy';
import { SurfPageTemplate } from '@/components/SurfPageTemplate/SurfPageTemplate';
import {
    getInitialOrchestratorConfig,
    getInitialSurfConfig,
} from '@/configuration';
import { SurfConfigProvider } from '@/contexts/SurfConfigContext';
import { SurfErrorMonitoringProvider } from '@/contexts/SurfErrorMonitoringProvider';
import { startPageOverrides } from '@/pages/index';
import { subscriptionDetailOverrides } from '@/pages/subscriptions/[subscriptionId]';
import { TranslationsProvider } from '@/translations/translationsProvider';
import { ApiName, SurfConfig } from '@/types';

import '../font/inter.css';

type AppOwnProps = {
    orchestratorConfig: OrchestratorConfig | null;
    surfConfig: SurfConfig | null;
};

function CustomApp({
    Component,
    pageProps,
    orchestratorConfig,
    surfConfig,
}: AppProps & AppOwnProps) {
    const [themeMode, setThemeMode] = useState<EuiThemeColorMode>(
        ColorModes.LIGHT,
    );

    const handleThemeSwitch = (newThemeMode: EuiThemeColorMode) => {
        setThemeMode(newThemeMode);
        localStorage.setItem('themeMode', newThemeMode);
    };

    useEffect(() => {
        // Initialize theme mode from localStorage or set it to 'light' if not present
        const storedTheme = localStorage.getItem('themeMode');
        if (
            !storedTheme ||
            (storedTheme !== ColorModes.LIGHT &&
                storedTheme !== ColorModes.DARK)
        ) {
            handleThemeSwitch(ColorModes.LIGHT);
        } else {
            handleThemeSwitch(storedTheme);
        }
    }, []);

    const customApis = [
        {
            apiName: ApiName.CIM,
            apiBaseUrl: surfConfig?.cimApiBaseUrl ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_CIM,
            apiBaseUrl: surfConfig?.cimGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_FEDERATION,
            apiBaseUrl: surfConfig?.federationGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_NMS_PARSER,
            apiBaseUrl: surfConfig?.nmsParserGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.NMS,
            apiBaseUrl: surfConfig?.nmsApiBaseUrl ?? '',
        },
    ];

    const orchestratorComponentOverride: OrchestratorComponentOverride = {
        subscriptionDetail: subscriptionDetailOverrides,
        startPage: startPageOverrides,
    };

    return (
        <WfoErrorBoundary>
            <OrchestratorConfigProvider
                initialOrchestratorConfig={orchestratorConfig}
            >
                <SurfConfigProvider initialOrchestratorConfig={surfConfig}>
                    <StoreProvider
                        initialOrchestratorConfig={orchestratorConfig}
                        orchestratorComponentOverride={
                            orchestratorComponentOverride
                        }
                        customApis={customApis}
                        componentMatcherExtender={
                            surfPydanticFormComponentMatcherExtender
                        }
                    >
                        <SurfErrorMonitoringProvider>
                            <SessionProvider session={pageProps.session}>
                                <SurfAuthWithPolicy>
                                    <EuiProvider
                                        theme={EuiThemeAmsterdam}
                                        colorMode={themeMode}
                                        modify={defaultOrchestratorTheme}
                                    >
                                        <TranslationsProvider>
                                            <Head>
                                                <link
                                                    rel="icon"
                                                    href="/favicon.png"
                                                />
                                                <title>
                                                    Workflow Orchestrator
                                                </title>
                                            </Head>
                                            <main className="app">
                                                <ConfirmationDialogContextWrapper>
                                                    <SurfPageTemplate
                                                        getAppLogo={getAppLogo}
                                                        onThemeSwitch={
                                                            handleThemeSwitch
                                                        }
                                                    >
                                                        <QueryParamProvider
                                                            adapter={
                                                                NextAdapter
                                                            }
                                                            options={{
                                                                removeDefaultsFromUrl:
                                                                    false,
                                                                enableBatching:
                                                                    true,
                                                            }}
                                                        >
                                                            <Component
                                                                {...pageProps}
                                                            />
                                                        </QueryParamProvider>
                                                    </SurfPageTemplate>
                                                </ConfirmationDialogContextWrapper>
                                                <WfoToastsList />
                                            </main>
                                        </TranslationsProvider>
                                    </EuiProvider>
                                </SurfAuthWithPolicy>
                            </SessionProvider>
                        </SurfErrorMonitoringProvider>
                    </StoreProvider>
                </SurfConfigProvider>
            </OrchestratorConfigProvider>
        </WfoErrorBoundary>
    );
}

CustomApp.getInitialProps = async (
    context: AppContext,
): Promise<AppOwnProps & AppInitialProps> => {
    const ctx = await App.getInitialProps(context);
    const isServerside = typeof window === 'undefined';

    // The orchestratorConfig and surfConfig are only available on the server
    // in environment variables.
    return {
        ...ctx,
        orchestratorConfig: isServerside
            ? getInitialOrchestratorConfig()
            : null,
        surfConfig: isServerside ? getInitialSurfConfig() : null,
    };
};

export default CustomApp;
