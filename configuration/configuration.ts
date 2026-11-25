import {
    Environment,
    OrchestratorConfig,
    getEnvironmentVariables,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfig } from '@/types';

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
        SHOW_WORKFLOW_USER_GUIDE,
        SHOW_BETA_WORKFLOW_LAYOUT_TOGGLE,
        EXPAND_WORKFLOW_USER_GUIDE_ON_START,
        OAUTH2_ACTIVE,
        ENABLE_SUPPORT_MENU_ITEM,
        SUPPORT_MENU_ITEM_URL,
        ENABLE_AO_STACK_STATUS,
        AO_STACK_STATUS_URL,
        START_WORKFLOW_FILTERS,
        PYDANTIC_FORMS_LEGACY_NULL_HANDLING,
        ORCHESTRATOR_AGENT_URL,
    } = getEnvironmentVariables([
        'USE_THEME_TOGGLE',
        'ENVIRONMENT_NAME',
        'ORCHESTRATOR_API_HOST',
        'ORCHESTRATOR_API_PATH',
        'ORCHESTRATOR_GRAPHQL_HOST',
        'ORCHESTRATOR_GRAPHQL_PATH',
        'ORCHESTRATOR_WEBSOCKET_URL',
        'USE_WEB_SOCKETS',
        'WORKFLOW_INFORMATION_LINK_URL',
        'SHOW_WORKFLOW_INFORMATION_LINK',
        'SHOW_WORKFLOW_USER_GUIDE',
        'SHOW_BETA_WORKFLOW_LAYOUT_TOGGLE',
        'EXPAND_WORKFLOW_USER_GUIDE_ON_START',
        'OAUTH2_ACTIVE',
        'ENABLE_SUPPORT_MENU_ITEM',
        'SUPPORT_MENU_ITEM_URL',
        'ENABLE_AO_STACK_STATUS',
        'AO_STACK_STATUS_URL',
        'START_WORKFLOW_FILTERS',
        'PYDANTIC_FORMS_LEGACY_NULL_HANDLING',
        'ORCHESTRATOR_AGENT_URL',
    ]);

    const graphqlEndpointCore = `${ORCHESTRATOR_GRAPHQL_HOST}${ORCHESTRATOR_GRAPHQL_PATH}`;
    const orchestratorApiBaseUrl = `${ORCHESTRATOR_API_HOST}${ORCHESTRATOR_API_PATH}`;
    const startWorkflowFilters = START_WORKFLOW_FILTERS?.trim()
        ? START_WORKFLOW_FILTERS.split('|')
        : undefined;

    return {
        orchestratorApiBaseUrl,
        graphqlEndpointCore,
        environmentName: ENVIRONMENT_NAME ?? Environment.DEVELOPMENT,
        orchestratorWebsocketUrl: ORCHESTRATOR_WEBSOCKET_URL,
        authActive: OAUTH2_ACTIVE?.toLowerCase() != 'false',
        useWebSockets: USE_WEB_SOCKETS?.toLowerCase() === 'true',
        useThemeToggle: USE_THEME_TOGGLE?.toLowerCase() === 'true',
        workflowInformationLinkUrl: WORKFLOW_INFORMATION_LINK_URL,
        showWorkflowInformationLink:
            SHOW_WORKFLOW_INFORMATION_LINK?.toLowerCase() === 'true',
        showWorkflowUserGuide:
            SHOW_WORKFLOW_USER_GUIDE?.toLowerCase() === 'true',
        showBetaWorkflowLayoutToggle:
            SHOW_BETA_WORKFLOW_LAYOUT_TOGGLE?.toLowerCase() === 'true',
        expandWorkflowUserGuideOnStart:
            EXPAND_WORKFLOW_USER_GUIDE_ON_START?.toLowerCase() === 'true',
        enableSupportMenuItem:
            ENABLE_SUPPORT_MENU_ITEM?.toLowerCase() === 'true',
        supportMenuItemUrl: SUPPORT_MENU_ITEM_URL,
        enableAoStackStatus: ENABLE_AO_STACK_STATUS?.toLowerCase() === 'true',
        aoStackStatusUrl: AO_STACK_STATUS_URL,
        startWorkflowFilters,
        pydanticFormsLegacyNullHandling:
            PYDANTIC_FORMS_LEGACY_NULL_HANDLING?.toLowerCase() === 'true',
        // An empty value must not reach the library: any string there shows the agent chat popup.
        orchestratorAgentUrl: ORCHESTRATOR_AGENT_URL?.trim() || undefined,
    };
};

export const getInitialSurfConfig = (): SurfConfig => {
    const {
        CIM_API_HOST,
        CIM_API_PATH,
        IMS_BASE_URL,
        OPA_CLIENT_ID,
        OPA_PUBLIC_BUNDLE_URL,
        CIM_GRAPHQL_PATH,
        CIM_WEBSOCKET_URL,
        GRAFANA_BASE_URL,
        NETWORK_DASHBOARD_BASE_URL,
        NMS_API_GRAPHQL_HOST,
        NMS_API_GRAPHQL_PATH,
        SENTRY_ENVIRONMENT,
        SENTRY_DSN_URL,
        TRACE_SAMPLE_RATE,
        JIRA_APPLICATION_URL,
        GNMI_WEBSOCKET_URL,
        GNMI_BACKEND_URL,
    } = getEnvironmentVariables([
        'CIM_API_HOST',
        'CIM_API_PATH',
        'IMS_BASE_URL',
        'OPA_CLIENT_ID',
        'OPA_PUBLIC_BUNDLE_URL',
        'CIM_GRAPHQL_PATH',
        'CIM_WEBSOCKET_URL',
        'GRAFANA_BASE_URL',
        'NETWORK_DASHBOARD_BASE_URL',
        'NMS_API_GRAPHQL_HOST',
        'NMS_API_GRAPHQL_PATH',
        'SENTRY_ENVIRONMENT',
        'SENTRY_DSN_URL',
        'TRACE_SAMPLE_RATE',
        'JIRA_APPLICATION_URL',
        'GNMI_WEBSOCKET_URL',
        'GNMI_BACKEND_URL',
    ]);

    const cimApiBaseUrl = `${CIM_API_HOST}${CIM_API_PATH}`;
    const imsBaseUrl = IMS_BASE_URL;

    return {
        cimApiBaseUrl,
        imsBaseUrl,
        openPolicyAgent: {
            publicBundleUrl: OPA_PUBLIC_BUNDLE_URL,
            clientId: OPA_CLIENT_ID,
        },
        cimGraphqlEndpoint: `${CIM_API_HOST}${CIM_GRAPHQL_PATH}`,
        cimWebsocketEndpoint: `${CIM_WEBSOCKET_URL}`,
        nmsApiGraphqlEndpoint: `${NMS_API_GRAPHQL_HOST}${NMS_API_GRAPHQL_PATH}`,
        grafanaBaseUrl: GRAFANA_BASE_URL,
        networkDashboardBaseUrl: NETWORK_DASHBOARD_BASE_URL,
        sentry: {
            environment: SENTRY_ENVIRONMENT.toLowerCase(),
            dsn: SENTRY_DSN_URL,
            traceSampleRate: TRACE_SAMPLE_RATE,
        },
        jiraAppBaseUrl: JIRA_APPLICATION_URL,
        gnmiWebsocketUrl: GNMI_WEBSOCKET_URL,
        gnmiBackendUrl: GNMI_BACKEND_URL,
    };
};
