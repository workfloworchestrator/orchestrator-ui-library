import process from 'process';

import {
    Environment,
    OrchestratorConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfig } from '@/types';

export const DEFAULT_GRAPHQL_CORE_ENDPOINT =
    'http://localhost:8080/api/graphql';
export const DEFAULT_ORCHESTRATOR_API_BASE_URL = 'http://localhost:8080/api';
export const DEFAULT_ORCHESTRATOR_WEBSOCKET_URL = 'ws://localhost:8080';

export const ENGINE_STATUS_ENDPOINT = '/settings/status';
export const PROCESS_STATUS_COUNTS_ENDPOINT = '/processes/status-counts';
export const PROCESSES_ENDPOINT = '/processes';
export const SUBSCRIPTION_ACTIONS_ENDPOINT = '/subscriptions/workflows';
export const SUBSCRIPTION_PROCESSES_ENDPOINT =
    '/processes/process-subscriptions-by-subscription-id';
export const DEFAULT_WORKFLOW_INFORMATION_LINK_URL =
    'https://confluence.ia.surf.nl/display/SURFNOC/';

export const getInitialOrchestratorConfig = (): OrchestratorConfig => {
    const orchestratorGraphqlBaseUrl =
        process.env.ORCHESTRATOR_GRAPHQL_HOST &&
        process.env.ORCHESTRATOR_GRAPHQL_PATH
            ? `${process.env.ORCHESTRATOR_GRAPHQL_HOST}${process.env.ORCHESTRATOR_GRAPHQL_PATH}`
            : DEFAULT_GRAPHQL_CORE_ENDPOINT;

    const orchestratorApiBaseUrl =
        process.env.ORCHESTRATOR_API_HOST && process.env.ORCHESTRATOR_API_PATH
            ? `${process.env.ORCHESTRATOR_API_HOST}${process.env.ORCHESTRATOR_API_PATH}`
            : DEFAULT_ORCHESTRATOR_API_BASE_URL;

    return {
        orchestratorApiBaseUrl,
        engineStatusEndpoint: orchestratorApiBaseUrl + ENGINE_STATUS_ENDPOINT,
        graphqlEndpointCore: orchestratorGraphqlBaseUrl,
        processStatusCountsEndpoint:
            orchestratorApiBaseUrl + PROCESS_STATUS_COUNTS_ENDPOINT,
        processesEndpoint: orchestratorApiBaseUrl + PROCESSES_ENDPOINT,
        environmentName:
            process.env.ENVIRONMENT_NAME ?? Environment.DEVELOPMENT,
        subscriptionActionsEndpoint:
            orchestratorApiBaseUrl + SUBSCRIPTION_ACTIONS_ENDPOINT,
        subscriptionProcessesEndpoint:
            orchestratorApiBaseUrl + SUBSCRIPTION_PROCESSES_ENDPOINT,
        orchestratorWebsocketUrl:
            process.env.ORCHESTRATOR_WEBSOCKET_URL ||
            DEFAULT_ORCHESTRATOR_WEBSOCKET_URL,
        authActive: process.env.AUTH_ACTIVE?.toLowerCase() != 'false',
        useWebSockets: process.env.USE_WEB_SOCKETS?.toLowerCase() === 'true',
        useThemeToggle: process.env.USE_THEME_TOGGLE?.toLowerCase() === 'true',
        workflowInformationLinkUrl:
            process.env.WORKFLOW_INFORMATION_LINK_URL ??
            DEFAULT_WORKFLOW_INFORMATION_LINK_URL,
        showWorkflowInformationLink:
            process.env.SHOW_WORKFLOW_INFORMATION_LINK?.toLowerCase() ===
            'true',
    };
};

export const getInitialSurfConfig = (): SurfConfig => {
    const DEFAULT_CIM_API_BASE_URL = 'http://localhost:8080/cim';
    const DEFAULT_CIM_GRAPHQL_BASE_URL = DEFAULT_CIM_API_BASE_URL + '/graphql';
    const DEFAULT_IMS_BASE_URL = 'https://ims-01.surfnet.nl:4445';
    const DEFAULT_OPA_PUBLIC_BUNDLE_URL = 'http://localhost:8080/opa/bundle';
    const DEFAULT_OPA_CLIENT_ID = 'unknownClientId';
    const DEFAULT_GRAFANA_BASE_URL = 'https://grafana.surf.net';
    const DEFAULT_NETWORK_DASHBOARD_BASE_URL =
        'https://netwerkdashboard.dev.automation.surf.net';

    const cimApiBaseUrl =
        process.env.CIM_API_HOST && process.env.CIM_API_PATH
            ? `${process.env.CIM_API_HOST}${process.env.CIM_API_PATH}`
            : DEFAULT_CIM_API_BASE_URL;

    const imsBaseUrl =
        process.env.IMS_API_HOST && process.env.IMS_API_PATH
            ? `${process.env.IMS_API_HOST}${process.env.IMS_API_PATH}`
            : DEFAULT_IMS_BASE_URL;

    return {
        cimApiBaseUrl,
        imsBaseUrl,
        openPolicyAgent: {
            publicBundleUrl:
                process.env.OPA_PUBLIC_BUNDLE_URL ??
                DEFAULT_OPA_PUBLIC_BUNDLE_URL,
            clientId: process.env.OPA_CLIENT_ID ?? DEFAULT_OPA_CLIENT_ID,
        },
        cimGraphqlEndpoint:
            process.env.GRAPHQL_ENDPOINT_SURF ?? DEFAULT_CIM_GRAPHQL_BASE_URL,
        grafanaBaseUrl:
            process.env.GRAFANA_BASE_URL ?? DEFAULT_GRAFANA_BASE_URL,
        networkDashboardBaseUrl:
            process.env.NETWORK_DASHBOARD_BASE_URL ??
            DEFAULT_NETWORK_DASHBOARD_BASE_URL,
    };
};
