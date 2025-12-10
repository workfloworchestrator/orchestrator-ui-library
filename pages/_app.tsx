import React, { useEffect, useState } from 'react';

import _ from 'lodash';
import { SessionProvider } from 'next-auth/react';
import { NextAdapter } from 'next-query-params';
import App, { AppContext, AppProps } from 'next/app';
import Head from 'next/head';
import { QueryParamProvider } from 'use-query-params';

import {
    EuiProvider,
    EuiThemeAmsterdam,
    EuiThemeColorMode,
} from '@elastic/eui';
import {
    ColorModes,
    ConfirmationDialogContextWrapper,
    OrchestratorComponentOverride,
    OrchestratorConfig,
    OrchestratorConfigProvider,
    StoreProvider,
    WfoErrorBoundary,
    WfoLogoSpinner,
    WfoToastsList,
    defaultOrchestratorTheme,
    emptyOrchestratorConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getAppLogo } from '@/components/AppLogo/AppLogo';
import { surfPydanticFormComponentMatcherExtender } from '@/components/PydanticFormFields';
import { SurfAuthWithPolicy } from '@/components/SurfAuthWithPolicy/SurfAuthWithPolicy';
import { SurfPageTemplate } from '@/components/SurfPageTemplate/SurfPageTemplate';
import {
    getInitialOrchestratorConfig,
    getInitialSurfConfig,
} from '@/configuration';
import {
    SurfConfigProvider,
    emptySurfConfig,
} from '@/contexts/SurfConfigContext';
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

function CustomApp({ Component, pageProps }: AppProps & AppOwnProps) {
    const [themeMode, setThemeMode] = useState<EuiThemeColorMode>(
        ColorModes.LIGHT,
    );

    const { orchestratorConfig, surfConfig } = pageProps;
    const [orchestratorLoadedConfig, setOrchestratorLoadedConfig] =
        useState<OrchestratorConfig>();
    const [surfLoadedConfig, setSurfLoadedConfig] = useState<SurfConfig>();

    useEffect(() => {
        if (
            orchestratorConfig &&
            !_.isEqual(orchestratorConfig, emptyOrchestratorConfig)
        ) {
            setOrchestratorLoadedConfig(orchestratorConfig);
        }

        if (surfConfig && !_.isEqual(surfConfig, emptySurfConfig)) {
            setSurfLoadedConfig(surfConfig);
        }
    }, [orchestratorConfig, surfConfig]);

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
            apiBaseUrl: surfLoadedConfig?.cimApiBaseUrl ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_CIM,
            apiBaseUrl: surfLoadedConfig?.cimGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_FEDERATION,
            apiBaseUrl: surfLoadedConfig?.federationGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.GRAPHQL_NMS_PARSER,
            apiBaseUrl: surfLoadedConfig?.nmsParserGraphqlEndpoint ?? '',
        },
        {
            apiName: ApiName.NMS,
            apiBaseUrl: surfLoadedConfig?.nmsApiBaseUrl ?? '',
        },
    ];

    const orchestratorComponentOverride: OrchestratorComponentOverride = {
        subscriptionDetail: subscriptionDetailOverrides,
        startPage: startPageOverrides,
    };

    if (!orchestratorLoadedConfig || !surfLoadedConfig)
        return <WfoLogoSpinner />;

    return (
        <WfoErrorBoundary>
            <OrchestratorConfigProvider
                initialOrchestratorConfig={orchestratorLoadedConfig}
            >
                <SurfConfigProvider
                    initialOrchestratorConfig={surfLoadedConfig}
                >
                    <StoreProvider
                        initialOrchestratorConfig={orchestratorLoadedConfig}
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
                                                                removeDefaultsFromUrl: false,
                                                                enableBatching: true,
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

CustomApp.getInitialProps = async (context: AppContext) => {
    const isServerside = typeof window === 'undefined';
    const appProps = await App.getInitialProps(context);

    return {
        ...appProps,
        pageProps: {
            ...appProps.pageProps,
            orchestratorConfig: isServerside
                ? getInitialOrchestratorConfig()
                : null,
            surfConfig: isServerside ? getInitialSurfConfig() : null,
        },
    };
};

export default CustomApp;
