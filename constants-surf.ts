// URLs
import {
    IPAM_ENDPOINT,
    PATH_START_NEW_TASK,
    PATH_START_NEW_WORKFLOW,
} from '@orchestrator-ui/orchestrator-ui-components';

export const PORT_SPEED_VCG = 'VCG';

// Endpoints
export const PATH_SERVICE_TICKETS = '/service-tickets';
export const PATH_NMS = '/nms';
export const PATH_NMS_CHASSIS = '/nms/chassis';
export const PATH_NMS_SERVICES = '/nms/services';
export const PATH_NMS_CUSTOMERS = '/nms/customers';
export const PATH_NMS_FIBERS = '/nms/fibers';
export const PATH_LIR_PREFIXES = '/lir-prefixes';
export const PATH_WIRELESS = '/wireless';
export const CIM_TICKETS_ENDPOINT = '/tickets';
export const CIM_PATCH_IMPACT_OVERRIDE_ENDPOINT = '/objects';
export const CIM_ACCEPT_IMPACT_ENDPOINT = '/accept';
export const CIM_FORMS_ENDPOINT = '/forms';
export const CIM_APP_SETTINGS_ENDPOINT = '/app-settings';
export const CIM_CREATE_SERVICE_TICKET_ENDPOINT = '/create';
export const CIM_ABORT_TICKET_ENDPOINT = '/abort';
export const CIM_CLOSE_WITHOUT_INFORM_ENDPOINT = '/close-without-inform';
export const CIM_RESTART_OPEN_RELATE_ENDPOINT = '/restart-open-relate-job';
export const CIM_RESTART_INFORM_ENDPOINT = '/restart-inform';
export const CIM_BULK_OVERRIDE_ENDPOINT = '/bulk-override';

// Other
export const ACTIVE_TICKETS_TABLE_LOCAL_STORAGE_KEY = 'activeTicketsTable';
export const COMPLETED_TICKETS_TABLE_LOCAL_STORAGE_KEY =
    'completedTicketsTable';
export const NMS_CHASSIS_TABLE_LOCAL_STORAGE_KEY = 'nmsChassisListTable';
export const NMS_FIBERS_TABLE_LOCAL_STORAGE_KEY = 'nmsFibersListTable';
export const NMS_SERVICES_TABLE_LOCAL_STORAGE_KEY = 'nmsServicesListTable';
export const NMS_CUSTOMER_DETAIL_PORTS_LOCAL_STORAGE_KEY =
    'nmsCustomerDetailPortsTable';
export const LIR_PREFIXES_TABLE_LOCAL_STORAGE_KEY = 'lirPrefixesTable';
export const DEFAULT_SERVICE_TICKET_LIST_PAGE_SIZE = 15;
// Page size '0' - show all rows
export const DEFAULT_LIR_PREFIXES_LIST_PAGE_SIZE = 0;
export const SERVICE_TICKET_POLLING_INTERVAL = 3000;
export const LIR_PREFIX_START_DATE_FLOAT_MULTIPLIER = 1000;
export const IP_PREFIX_PRODUCT_TYPE = 'LIR_PREFIX';
const CREATE_IP_LIR_PREFIX_PATH = 'create_ip_lir_prefix';
export const LIR_PREFIX_WORKFLOW_FREE_IP_PREFIX = `${PATH_START_NEW_WORKFLOW}/${CREATE_IP_LIR_PREFIX_PATH}?productId=`;
export const FIBER_PLANNED_WORK_TASK_PATH = 'task_fiber_planned_work';
export const FIBER_PLANNED_WORK_TASK_OLO_CIRCUIT_ID = `${PATH_START_NEW_TASK}/${FIBER_PLANNED_WORK_TASK_PATH}?olo_circuit_id=`;

// IPAM
export const IPAM_BASE_PATH = '/surf/ipam';
export const IPAM_ADDRESS_BY_ID_PATH = `${IPAM_BASE_PATH}/address_by_id`;
export const IPAM_PREFIX_BY_ID_PATH = `${IPAM_BASE_PATH}/prefix_by_id`;
export const IPAM_PREFIX_FILTERS_PATH = `${IPAM_BASE_PATH}/prefix_filters`;
export const IPAM_PREFIX_SUBSCRIPTIONS_PATH = `${IPAM_BASE_PATH}/prefix_subscriptions`;
export const IPAM_FREE_SUBNETS_ENDPOINT = `${IPAM_ENDPOINT}/free_subnets`;
export const IPAM_FREE_LIR_PREFIXES_PATH = `${IPAM_BASE_PATH}/free_lir_prefixes`;
export const IPAM_SUBNETS_ENDPOINT = `${IPAM_ENDPOINT}/subnets`;

// IMS
export const IMS_BASE_PATH = '/surf/ims';
export const IMS_NODE_BY_ID_PATH = `${IMS_BASE_PATH}/node_by_id`;
export const IMS_SERVICE_BY_IMS_SERVICE_ID_PATH = `${IMS_BASE_PATH}/service_by_ims_service_id`;
export const IMS_INTERNAL_PORT_BY_IMS_PORT = `${IMS_BASE_PATH}/internal_port_by_ims_port`;
export const IMS_PORT_BY_IMS_PORT = `${IMS_BASE_PATH}/port_by_ims_port`;

// GNMI
export const PATH_METRICS_PORT_STATUS = 'port-status';
export const PATH_METRICS_TRAFFIC = 'traffic';
export const PATH_METRICS_PHYSICAL_CHANNEL = 'physical-channel';
// RIPE
export const RIPE_BASE_PATH = '/surf/ripe';
export const RIPE_INETNUM_PATH = `${RIPE_BASE_PATH}/inet`;

// Customer abbreviation URL helpers
const encodeCustomerAbbr = (shortcode: string): string =>
    shortcode.split('/').map(encodeURIComponent).join('/');

export const getCustomerDetailPath = (shortcode: string): string =>
    `${PATH_NMS_CUSTOMERS}/${encodeCustomerAbbr(shortcode)}`;

export const decodeCustomerAbbr = (segments: string | string[]): string => {
    const parts = Array.isArray(segments) ? segments : [segments];
    return parts.map(decodeURIComponent).join('/');
};
