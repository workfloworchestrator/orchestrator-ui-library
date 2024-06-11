// URLs
import {
    IPAM_ENDPOINT,
    PATH_START_NEW_WORKFLOW,
} from '@orchestrator-ui/orchestrator-ui-components';

export const IP_PREFIXES =
    'https://orchestrator-v1.automation.surf.net/prefixes';
export const ORCHESTRATOR_V1 = 'https://orchestrator-v1.automation.surf.net/';
export const ORCHESTRATOR_V1_TICKETS =
    'https://orchestrator-v1.automation.surf.net/tickets';
export const ISSUE_LIST =
    'https://confluence.ia.surf.nl/display/SURFNOC/Known+issues+Orchestrator-UI+V2';

// Endpoints
export const PATH_SERVICE_TICKETS = '/service-tickets';
export const PATH_NMS = '/nms';
export const PATH_NMS_CHASSIS = '/nms/chassis';
export const PATH_NMS_SERVICES = '/nms/services';
export const PATH_NMS_CUSTOMERS = '/nms/customers';
export const PATH_LIR_PREFIXES = '/lir-prefixes';
export const CIM_TICKETS_ENDPOINT = '/tickets';
export const CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT = '/objects';
export const CIM_ACCEPT_IMPACT_ENDPOINT = '/accept';
export const CIM_FORMS_ENDPOINT = '/forms';
export const CIM_APP_SETTINGS_ENDPOINT = '/app-settings';
export const CIM_CREATE_SERVICE_TICKET_ENDPOINT = '/create';
export const CIM_ABORT_TICKET_ENDPOINT = '/abort';
export const CIM_CLOSE_WITHOUT_INFORM_ENDPOINT = '/close-without-inform';
export const CIM_RESTART_OPEN_RELATE_ENDPOINT = '/restart-open-relate-job';

// Other
export const ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY = 'activeTicketsTable';
export const COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY =
    'completedTicketsTable';
export const NMS_CHASSIS_TABLE_LOCAL_STORAGE_KEY = 'nmsChassisListTable';
export const NMS_SERVICES_TABLE_LOCAL_STORAGE_KEY = 'nmsServicesListTable';
export const LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY = 'lirPrefixesTable';
export const DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE = 15;
export const DEFAULT_LIR_PREFIXES_LIST_PAGE_SIZE = 100;
export const SERVICE_TICKET_POLLING_INTERVAL = 3000;
export const LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER = 1000;
const CREATE_IP_PREFIX_PATH = 'create_ip_prefix';
const IP_PREFIX_PRODUCT_ID = 'a1f3cf7d-c3c5-469b-9aab-e8cafb262ad7';
export const LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX = `${PATH_START_NEW_WORKFLOW}/${CREATE_IP_PREFIX_PATH}?productId=${IP_PREFIX_PRODUCT_ID}`;

// IPAM
export const IPAM_BASE_PATH = '/surf/ipam';
export const IPAM_ADDRESS_BY_ID_PATH = `${IPAM_BASE_PATH}/address_by_id`;
export const IPAM_PREFIX_BY_ID_PATH = `${IPAM_BASE_PATH}/prefix_by_id`;
export const IPAM_PREFIX_FILTERS_PATH = `${IPAM_BASE_PATH}/prefix_filters`;
export const IPAM_PREFIX_SUBSCRIPTIONS_PATH = `${IPAM_BASE_PATH}/prefix_subscriptions`;
export const IPAM_FREE_SUBNETS_ENDPOINT = `${IPAM_ENDPOINT}/free_subnets`;

// IMS
export const IMS_BASE_PATH = '/surf/ims';
export const IMS_NODE_BY_ID_PATH = `${IMS_BASE_PATH}/node_by_id`;
export const IMS_SERVICE_BY_IMS_SERVICE_ID_PATH = `${IMS_BASE_PATH}/service_by_ims_service_id`;
export const IMS_PORT_BY_IMS_PORT = `${IMS_BASE_PATH}/internal_port_by_ims_port`;
