import React, { useEffect, useState } from 'react';
import NoSSR from 'react-no-ssr';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { QueryClientConfig } from 'react-query/types/core/types';

import { SessionProvider } from 'next-auth/react';
import { NextAdapter } from 'next-query-params';
import App, { AppContext, AppInitialProps, AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { QueryParamProvider } from 'use-query-params';

import {
    EuiProvider,
    EuiSideNavItemType,
    EuiThemeColorMode,
} from '@elastic/eui';
import '@elastic/eui/dist/eui_theme_light.min.css';
import {
    ColorModes,
    ConfirmationDialogContextWrapper,
    Environment,
    OrchestratorComponentOverride,
    OrchestratorConfig,
    OrchestratorConfigProvider,
    StoreProvider,
    WfoErrorBoundary,
    WfoMenuItemLink,
    WfoPageTemplate,
    WfoToastsList,
    defaultOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { getAppLogo } from '@/components/AppLogo/AppLogo';
import { WfoAuthWithPolicy } from '@/components/WfoAuthWithPolicy/WfoAuthWithPolicy';
import {
    getInitialOrchestratorConfig,
    getInitialSurfConfig,
} from '@/configuration';
import {
    IP_PREFIXES,
    ISSUE_LIST,
    ORCHESTRATOR_V1,
    ORCHESTRATOR_V1_TICKETS,
    PATH_SERVICE_TICKETS,
} from '@/constants-surf';
import { SurfApiClientContextProvider } from '@/contexts/SurfApiClientContext';
import { SurfConfigProvider } from '@/contexts/SurfConfigContext';
import { startPageOverrides } from '@/pages/index';
import { subscriptionDetailOverrides } from '@/pages/subscriptions/[subscriptionId]';
import { TranslationsProvider } from '@/translations/translationsProvider';
import { ApiName, SurfConfig } from '@/types';

import '../font/inter.css';

type AppOwnProps = {
    orchestratorConfig: OrchestratorConfig;
    surfConfig: SurfConfig;
};

const queryClientConfig: QueryClientConfig = {
    defaultOptions: {
        queries: {
            cacheTime: 5 * 1000,
            refetchOnWindowFocus: true,
        },
    },
};

function CustomApp({
    Component,
    pageProps,
    orchestratorConfig,
    surfConfig,
}: AppProps & AppOwnProps) {
    const router = useRouter();
    const [queryClient] = useState(() => new QueryClient(queryClientConfig));
    const [environment] = useState<Environment | string>(
        orchestratorConfig.environmentName,
    );

    // Navigate to service tickets v1 if the environment is production
    const getServiceTicketMenuItems = (
        envName: Environment | string,
    ): EuiSideNavItemType<object>[] => {
        if (envName === Environment.PRODUCTION) {
            return [
                {
                    name: 'Service Tickets V1 - prod',
                    id: '8',
                    isSelected: router.pathname === ORCHESTRATOR_V1_TICKETS,
                    href: ORCHESTRATOR_V1_TICKETS,
                    onClick: (e) => {
                        e.preventDefault();
                        router.push(ORCHESTRATOR_V1_TICKETS);
                    },
                },
            ];
        } else {
            return [
                {
                    name: 'Service Tickets',
                    id: '8',
                    isSelected: router.pathname === PATH_SERVICE_TICKETS,
                    href: PATH_SERVICE_TICKETS,
                    renderItem: () => (
                        <WfoMenuItemLink
                            path={PATH_SERVICE_TICKETS}
                            translationString="Service Tickets"
                            isSelected={
                                router.pathname === PATH_SERVICE_TICKETS
                            }
                        />
                    ),
                },
            ];
        }
    };

    const getMenuItems = (
        defaultMenuItems: EuiSideNavItemType<object>[],
    ): EuiSideNavItemType<object>[] => [
        ...defaultMenuItems,
        ...getServiceTicketMenuItems(environment),
        {
            name: 'Orchestrator V1 - production',
            id: '9',
            isSelected: router.pathname === ORCHESTRATOR_V1,
            href: ORCHESTRATOR_V1,
            renderItem: () => (
                <WfoMenuItemLink
                    path={ORCHESTRATOR_V1}
                    target="_blank"
                    translationString="Orchestrator V1"
                />
            ),
        },
        {
            name: 'LIR Prefixes - Orch-V1-prod',
            id: '10',
            isSelected: router.pathname === IP_PREFIXES,
            href: IP_PREFIXES,
            renderItem: () => (
                <WfoMenuItemLink
                    path={IP_PREFIXES}
                    target="_blank"
                    translationString="LIR Prefixes"
                />
            ),
        },
        {
            name: 'Known issues UI V2',
            id: '11',
            isSelected: router.pathname === ISSUE_LIST,
            href: ISSUE_LIST,
            renderItem: () => (
                <WfoMenuItemLink
                    path={ISSUE_LIST}
                    target="_blank"
                    translationString="Known issues UI V2"
                />
            ),
        },
    ];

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
            apiBaseUrl: surfConfig.cimApiBaseUrl,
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
                    >
                        <NoSSR>
                            <SessionProvider session={pageProps.session}>
                                <WfoAuthWithPolicy>
                                    <EuiProvider
                                        colorMode={themeMode}
                                        modify={defaultOrchestratorTheme}
                                    >
                                        <SurfApiClientContextProvider>
                                            <QueryClientProvider
                                                client={queryClient}
                                                contextSharing={true}
                                            >
                                                <TranslationsProvider>
                                                    <Head>
                                                        <link
                                                            rel="icon"
                                                            href="/favicon.png"
                                                        />
                                                        <title>
                                                            Workflow
                                                            Orchestrator
                                                        </title>
                                                    </Head>
                                                    <main className="app">
                                                        <ConfirmationDialogContextWrapper>
                                                            <WfoPageTemplate
                                                                getAppLogo={
                                                                    getAppLogo
                                                                }
                                                                overrideMenuItems={
                                                                    getMenuItems
                                                                }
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
                                                            </WfoPageTemplate>
                                                        </ConfirmationDialogContextWrapper>
                                                        <WfoToastsList />
                                                        <ReactQueryDevtools
                                                            initialIsOpen={
                                                                false
                                                            }
                                                        />
                                                    </main>
                                                </TranslationsProvider>
                                            </QueryClientProvider>
                                        </SurfApiClientContextProvider>
                                    </EuiProvider>
                                </WfoAuthWithPolicy>
                            </SessionProvider>
                        </NoSSR>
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
    return {
        ...ctx,
        orchestratorConfig: getInitialOrchestratorConfig(),
        surfConfig: getInitialSurfConfig(),
    };
};

export default CustomApp;
