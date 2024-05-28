import {
    Environment,
    OrchestratorConfig,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfig } from '@/types';
import { getMultipleEnvironmentVariables } from '@/utils/getEnvironmentVariables';

export const DEFAULT_ORCHESTRATOR_WEBSOCKET_URL = 'ws://localhost:8080';
export const DEFAULT_WORKFLOW_INFORMATION_LINK_URL =
    'https://confluence.ia.surf.nl/display/SURFNOC/';

export const getInitialOrchestratorConfig = (): OrchestratorConfig => {
    const {
        USE_THEME_TOGGLE,
        ENVIRONMENT_NAME,
        ORCHESTRATOR_API_HOST,
        ORCHESTRATOR_API_PATH,
        ORCHESTRATOR_GRAPHQL_HOST,
        ORCHESTRATOR_GRAPHQL_PATH,
        ORCHESTRATOR_WEBSOCKET_URL,
        USE_WEB_SOCKETS,
        WORKFLOW_INFORMATION_LINK_URL,
        SHOW_WORKFLOW_INFORMATION_LINK,
        AUTH_ACTIVE,
    } = getMultipleEnvironmentVariables({
        USE_THEME_TOGGLE: { key: 'USE_THEME_TOGGLE' },

        ENVIRONMENT_NAME: { key: 'ENVIRONMENT_NAME' },
        ORCHESTRATOR_API_HOST: { key: 'ORCHESTRATOR_API_HOST' },
        ORCHESTRATOR_API_PATH: { key: 'ORCHESTRATOR_API_PATH' },
        ORCHESTRATOR_GRAPHQL_HOST: { key: 'ORCHESTRATOR_GRAPHQL_HOST' },
        ORCHESTRATOR_GRAPHQL_PATH: { key: 'ORCHESTRATOR_GRAPHQL_PATH' },
        ORCHESTRATOR_WEBSOCKET_URL: { key: 'ORCHESTRATOR_WEBSOCKET_URL' },
        USE_WEB_SOCKETS: { key: 'USE_WEB_SOCKETS' },
        WORKFLOW_INFORMATION_LINK_URL: { key: 'WORKFLOW_INFORMATION_LINK_URL' },
        SHOW_WORKFLOW_INFORMATION_LINK: {
            key: 'SHOW_WORKFLOW_INFORMATION_LINK',
        },
        AUTH_ACTIVE: { key: 'AUTH_ACTIVE' },
    });

    const graphqlEndpointCore = `${ORCHESTRATOR_GRAPHQL_HOST}${ORCHESTRATOR_GRAPHQL_PATH}`;
    const orchestratorApiBaseUrl = `${ORCHESTRATOR_API_HOST}${ORCHESTRATOR_API_PATH}`;

    return {
        orchestratorApiBaseUrl,
        graphqlEndpointCore,
        environmentName: ENVIRONMENT_NAME ?? Environment.DEVELOPMENT,
        orchestratorWebsocketUrl:
            ORCHESTRATOR_WEBSOCKET_URL || DEFAULT_ORCHESTRATOR_WEBSOCKET_URL,
        authActive: AUTH_ACTIVE?.toLowerCase() != 'false',
        useWebSockets: USE_WEB_SOCKETS?.toLowerCase() === 'true',
        useThemeToggle: USE_THEME_TOGGLE?.toLowerCase() === 'true',
        workflowInformationLinkUrl:
            WORKFLOW_INFORMATION_LINK_URL ??
            DEFAULT_WORKFLOW_INFORMATION_LINK_URL,
        showWorkflowInformationLink:
            SHOW_WORKFLOW_INFORMATION_LINK?.toLowerCase() === 'true',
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

    const {
        CIM_API_HOST,
        CIM_API_PATH,
        IMS_BASE_URL,
        OPA_CLIENT_ID,
        OPA_PUBLIC_BUNDLE_URL,
        GRAPHQL_ENDPOINT_SURF,
        GRAFANA_BASE_URL,
        NETWORK_DASHBOARD_BASE_URL,
    } = getMultipleEnvironmentVariables({
        CIM_API_HOST: { key: 'CIM_API_HOST' },
        CIM_API_PATH: { key: 'CIM_API_PATH' },
        IMS_BASE_URL: { key: 'IMS_BASE_URL' },
        OPA_CLIENT_ID: { key: 'OPA_CLIENT_ID' },
        OPA_PUBLIC_BUNDLE_URL: { key: 'OPA_PUBLIC_BUNDLE_URL' },
        GRAPHQL_ENDPOINT_SURF: { key: 'GRAPHQL_ENDPOINT_SURF' },
        GRAFANA_BASE_URL: { key: 'GRAFANA_BASE_URL' },
        NETWORK_DASHBOARD_BASE_URL: { key: 'NETWORK_DASHBOARD_BASE_URL' },
    });

    const cimApiBaseUrl =
        CIM_API_HOST && CIM_API_PATH
            ? `${CIM_API_HOST}${CIM_API_PATH}`
            : DEFAULT_CIM_API_BASE_URL;

    const imsBaseUrl = IMS_BASE_URL ?? DEFAULT_IMS_BASE_URL;

    return {
        cimApiBaseUrl,
        imsBaseUrl,
        openPolicyAgent: {
            publicBundleUrl:
                OPA_PUBLIC_BUNDLE_URL ?? DEFAULT_OPA_PUBLIC_BUNDLE_URL,
            clientId: OPA_CLIENT_ID ?? DEFAULT_OPA_CLIENT_ID,
        },
        cimGraphqlEndpoint:
            GRAPHQL_ENDPOINT_SURF ?? DEFAULT_CIM_GRAPHQL_BASE_URL,
        grafanaBaseUrl: GRAFANA_BASE_URL ?? DEFAULT_GRAFANA_BASE_URL,
        networkDashboardBaseUrl:
            NETWORK_DASHBOARD_BASE_URL ?? DEFAULT_NETWORK_DASHBOARD_BASE_URL,
    };
};
