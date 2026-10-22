/** CIM */
import { ReactNode } from 'react';

import type {
    Customer,
    CustomerDescriptions,
    GraphQlResultPage,
    GraphQlSinglePage,
    GraphqlFilter,
    Process,
    ProductBlockInstance,
    ProductDefinition,
    Subscription,
    SubscriptionDetail,
} from '@orchestrator-ui/orchestrator-ui-components';

import { ProductType } from '@/components';
import { NmsPlannedWork } from '@/rtk/endpoints/nmsServicePlannedWork';

// Mirrors the backend `ProductTag` StrEnum. A subset is grouped into service
// domains via PRODUCT_TAGS_BY_SERVICE_DOMAIN on the backend.
export enum ProductTag {
    AGGSP = 'AGGSP',
    AGGSPNL = 'AGGSPNL',
    IPBGP = 'IPBGP',
    IPS = 'IPS',
    L2VPN = 'L2VPN',
    L3VPN = 'L3VPN',
    LP = 'LP',
    LR = 'LR',
    MSC = 'MSC',
    MSCNL = 'MSCNL',
    NSILP = 'NSILP',
    NSISTP = 'NSISTP',
    NSISTPNL = 'NSISTPNL',
    SP = 'SP',
    SPNL = 'SPNL',

    // Product tags that carry inform roles beyond the default (SNM, IMLC).
    FW = 'FW',
    OS_TFT = 'OS-TFT',
    WIRED = 'WIRED',
    OS_ALIEN = 'OS-ALIEN',
    OS_TRAIL = 'OS-TRAIL',

    // Frontend-only: used by the tagged-port logic in PydanticFormFields.
    // Not present in the backend ProductTag enum.
    IRBSP = 'IRBSP',
}

// Incomplete list, only the workflows that need to be hardcoded in the UI
export enum OrchestratorWorkflow {
    MODIFY_CORE_LINK_MAINTENANCE = 'modify_core_link_maintenance',
}

export interface ProductTypeSelection {
    impacted_services: ImpactedServiceDomains[]; // backend requires min 1 item
    expected_impact: Impact;
}

export interface CreateServiceTicketPayload {
    ims_pw_id: string | null;
    jira_ticket_id: string;
    title_nl: string;
    type: ServiceTicketType;
    product_type_selection: ProductTypeSelection | null;
    impacted_product_tags: ProductTag[] | null;
}

export enum ServiceTicketProcessState {
    NEW = 'new',
    OPEN = 'open',
    OPEN_RELATED = 'open_related',
    OPEN_ACCEPTED = 'open_accepted',
    UPDATED = 'updated',
    ABORTED = 'aborted',
    CLOSED = 'closed',
    CLOSED_WITHOUT_INFORM = 'closed_without_inform',
}

export enum ServiceTicketTransitionValue {
    RELATING = 'relating',
    ACCEPTING = 'accepting',
    ABORTING = 'aborting',
    OPENING = 'opening',
    OPEN_AND_CLOSE = 'open_and_close',
    UPDATING = 'updating',
    CLOSING = 'closing',
    CLEANING = 'cleaning',
    CLOSING_WITHOUT_INFORMING = 'closing_without_informing',
    SEND_RFO_REPORT = 'send_rfo_report',
}

export type ServiceTicketTransition = ServiceTicketTransitionValue | null;

/**
 * @deprecated It will be replaced eventually with ServiceTicketDefinitionGraphQl as well for the detail page
 */
export type ServiceTicketDefinition = {
    _id: string;
    statusColorField?: string;
    jira_ticket_id: string;
    priority?: string;
    opened_by: string;
    process_state: ServiceTicketProcessState;
    start_date: string;
    create_date: string;
    last_update_time: string;
    title_nl: string;
    title_en?: string;
    transition_action?: ServiceTicketTransition;
    isDeletable?: boolean;
};

export type ServiceTicketDefinitionGraphQl = {
    id: string;
    jiraTicketId: string;
    priority: string | null;
    openedBy: string;
    processState: ServiceTicketProcessState;
    startDate: string;
    createDate: string;
    endDate: string;
    lastUpdateTime: string;
    titleNl: string;
    titleEn: string | null;
    transitionAction: ServiceTicketTransition | null;
    ticketType: keyof typeof ServiceTicketType;
};

export type ServiceTicketListColumns = ServiceTicketDefinitionGraphQl &
    Omit<ServiceTicketDefinitionGraphQl, 'id'> & {
        statusColorField: string;
        isDeletable: boolean;
    };

export type ServiceTicketListItem = Pick<
    Process,
    | 'workflowName'
    | 'lastStep'
    | 'lastStatus'
    | 'workflowTarget'
    | 'createdBy'
    | 'assignee'
    | 'processId'
    | 'subscriptions'
> & {
    startedAt: Date;
    lastModifiedAt: Date;
    productName?: string;
    productTag?: string;
    customer: string;
    customerAbbreviation: string;
};

export enum ServiceTicketLogType {
    OPEN = 'open',
    UPDATE = 'update',
    CLOSE = 'close',
}

export interface ServiceTicketLog {
    entry_time: string;
    update_nl: string;
    update_en: string;
    log_type: ServiceTicketLogType;
    logged_by: string;
    transition: ServiceTicketTransition;
    completed: boolean;
    log_id: string;
}

// Impact level: UNKNOWN - Lowest, DOWN - Highest
export enum Impact {
    UNKNOWN = 'unknown',
    NO_IMPACT = 'no_impact',
    REDUCED_REDUNDANCY = 'reduced_redundancy',
    RESILIENCE_LOSS = 'resilience_loss',
    DOWN = 'down',
}

export enum ImpactNotificationLevel {
    REDUCED_REDUNDANCY = 'Reduced Redundancy', // Notify on reduced redundancy
    RESILIENCE_LOSS = 'Loss of Resiliency',
    DOWN = 'Downtime',
    NEVER = 'Never', // Notify never
}

export interface IMSCircuit {
    ims_circuit_id: number;
    ims_circuit_name: string;
    impact: Impact;
    extra_information?: string;
}

export interface ImpactedCustomer {
    customer_id: string;
    customer_name: string;
    customer_abbrev: string;
    customer_minl: ImpactNotificationLevel;
}

export interface ServiceTicketBackgroundJobCount {
    number_of_active_jobs: number;
}

export interface ImpactedCustomerContact {
    name: string;
    email: string;
}

export interface ImpactedRelatedCustomer {
    customer: ImpactedCustomer;
    customer_subscription_description?: string;
    contacts: ImpactedCustomerContact[];
}

export interface ImpactedObject {
    impact_override: Impact;
    subscription_id: string;
    product_type: string;
    logged_by: string;
    ims_circuits: IMSCircuit[];
    owner_customer: ImpactedCustomer;
    subscription_description: string;
    owner_customer_description?: string;
    owner_customer_contacts: ImpactedCustomerContact[];
    related_customers: ImpactedRelatedCustomer[];
    impact_aggregate: Impact;
}

export type SortableColumn<T, V> = {
    label: T;
    sortableValue: V;
};

export type ImpactColumn = SortableColumn<Impact, number>;

export type ImpactTableColumns = {
    subscriptionId: string;
    subscriptionDescription: string;
    impactOverride: ImpactColumn;
    affectedCustomers: number; //think about 0 or null
    informedCustomers: number;
    imsCalculatedImpact: ImpactColumn;
    showImpactOverride: boolean;
    impactedObjectIndex?: number;
};

export enum ImpactedCustomerRelation {
    OWNER = 'owner',
    RELATED = 'related',
    PORT_RELATED = 'port related',
    GRANTED_PERMISSION = 'granted permission',
}

export enum ImpactedServiceDomains {
    SURF_NETWORK = 'surf_network',
    FIREWALL = 'firewall',
    TFT = 'tft',
    OPTICAL = 'optical',
}

export enum ImpactedObjectSource {
    IMS = 'ims',
    Manual = 'manual',
}

export enum ServiceTicketType {
    PLANNED_WORK = 'planned work',
    INCIDENT = 'incident',
    MAJOR_DISRUPTION = 'grote storing',
}

export interface BackgroundJobLog {
    message: string;
    customer_id?: string;
    subscription_id?: string;
    entry_time: string;
    process_state: string;
    context: object;
}

export interface BackgroundJobLogColumns {
    entryTime: string;
    processState: string;
    message: string;
    context: object;
}

export interface Email {
    _id: string;
    customer: ImpactedCustomer;
    message: string;
    to: ImpactedCustomerContact[];
    cc: ImpactedCustomerContact[];
    bcc: ImpactedCustomerContact[];
    language: string;
    subject: string;
    attachments: string[];
}

export type EmailLogInDB = {
    entry_time: string;
    log_type: string;
    log_id: string;
    emails: Email[];
};

export type EmailLog = {
    name: string;
    sentBy: string;
    isSendRfoReport?: boolean;
} & EmailLogInDB;

export interface ServiceTicketWithDetails extends ServiceTicketDefinition {
    ims_pw_id: string | null;
    end_date: string;
    last_update_time: string;
    type: ServiceTicketType;
    impacted_object_source: ImpactedObjectSource;
    product_type_selection: ProductTypeSelection | null;
    impacted_product_tags: ProductTag[] | null;
    logs: ServiceTicketLog[];
    impacted_objects: ImpactedObject[];
    background_logs: BackgroundJobLog[];
    email_logs: EmailLog[];
    priority: string;
    customers_to_inform: ImpactedCustomer[];
}

export interface ImsInfo {
    impact: Impact;
    ims_circuit_id: number;
    ims_circuit_name: string;
    extra_information?: string;
}

export enum Locale {
    enUS = 'en-GB',
    nlNL = 'nl-NL',
}

export enum ServiceTicketTabIds {
    GENERAL_TAB = 'general-id',
    NOTIFICATION_LOG = 'notification-log-id',
    SENT_EMAILS = 'sent-emails-id',
}

export interface ServiceTicketDetailPageTab {
    id: ServiceTicketTabIds;
    translationKey: string;
    prepend?: ReactNode;
    append?: ReactNode;
}

export interface MinlObjectFromApi {
    created_at: number;
    customer_id: string;
    id: string;
    impact: ImpactNotificationLevel;
    last_modified: number;
    subscription_id: string;
}

export type ImpactTableExpandedRowColumns = {
    customer: ImpactedCustomer;
    relation: ImpactedCustomerRelation;
    contacts: ImpactedCustomerContact[];
    effectiveImpact: Impact;
    minl?: ImpactNotificationLevel | null;
    effectiveNotification: ImpactNotificationLevel;
    isCustomerInformed: boolean;
};

export type CustomerWithContacts = {
    name: string;
    contacts: ImpactedCustomerContact[];
};

export interface EmailStep {
    name: string;
    status: ServiceTicketLogType | null;
    sentBy: string;
    stepId: string;
    executed: string;
    emails: Email[];
    isSendRfoReport?: boolean;
}

export type EmailListItem = {
    step: EmailStep;
    isExpanded: boolean;
    isButton: boolean;
};

export type ImpactTableExpandedRowData = {
    expandedRowData: ImpactTableExpandedRowColumns[];
    informedCustomers: ImpactedCustomer[];
};

export type DescriptionListItem = {
    title: string;
    description: string;
};

type ImsTicket = {
    end_datetime: string;
    name: string;
    start_datetime: string;
};

type JiraTicket = {
    end_date: string;
    incident_impact: string;
    start_date: string;
    status: string;
    summary: string;
    ticket_id: string;
};

export type ServiceTicketUserInput = {
    ims_ticket: ImsTicket;
    jira_ticket: JiraTicket;
    ticket_id: string;
    ticket_type: ServiceTicketType;
    product_type_selection?: ProductTypeSelection;
    impacted_product_tags?: ProductTag[];
};

export enum EmailType {
    OPEN = 'open',
    UPDATE = 'update',
    OPEN_CLOSE = 'open_and_close',
    CLOSE = 'close',
    SEND_RFO_REPORT = 'send_rfo_report',
}

export interface EmailServiceTicketPayload {
    cim_ticket_id: string;
    title_nl: string;
    description_nl: string;
    title_en: string;
    description_en: string;
    mail_subject: string;
    start_date?: string;
    end_date?: string;
}

export type InformedCustomersWithIndex = {
    informedCustomers: ImpactedCustomer[];
    impactedObjectIndex: number;
};

export type CimAppSettingsFromApi = {
    default_sending_level: ImpactNotificationLevel;
};

export type CimAppSettings = {
    defaultSendingLevel: ImpactNotificationLevel;
};

export type SurfConfig = {
    cimApiBaseUrl: string;
    imsBaseUrl: string;
    openPolicyAgent: {
        publicBundleUrl: string;
        clientId: string;
    };
    cimGraphqlEndpoint: string;
    cimWebsocketEndpoint: string;
    nmsApiGraphqlEndpoint: string;
    grafanaBaseUrl: string;
    networkDashboardBaseUrl: string;
    sentry: {
        environment: string;
        dsn: string;
        traceSampleRate: string;
    };
    jiraAppBaseUrl: string;
    gnmiWebsocketUrl: string;
    gnmiBackendUrl: string;
};

export enum ApiName {
    CIM = 'cim',
    GRAPHQL_CIM = 'graphqlCim',
    GRAPHQL_NMS_API = 'graphqlNmsApi',
    IMS = 'ims',
    GNMI = 'gnmi',
}

export enum CimCacheTags {
    cimSettings = 'cimSettings',
    serviceTickets = 'serviceTickets',
}

export interface CustomerWithEmailsMesssages {
    customer: ImpactedCustomer;
    to: ImpactedCustomerContact[];
    messages: string[];
}

export type IpPrefixSubscription = {
    customer_id: string;
    subscription_id: string;
    id: number;
    prefix: string;
    description: string;
    state: IpamState;
    parent: string;
    version: number;
    prefixlen: number;
    family: number;
    network_address_as_int: number;
    start_date: number;
};

export type IpAddress = SortableColumn<string, number>;

export type IpPrefixSubscriptionListItem = Pick<
    IpPrefixSubscription,
    'description' | 'state' | 'family'
> & {
    prefix: IpAddress;
    parent: IpAddress;
    customerId: string;
    subscriptionId: string;
    prefixLen: number;
    startDate: number;
};

export interface LirPrefixFilter {
    name: string;
    selected: boolean;
    count: number;
}

export type RelatedSubscriptionForChassis = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'note' | 'status'
> & {
    customer: Customer;
    product: Pick<ProductDefinition, 'tag' | 'productType'>;
};

export type RelatedSubscriptionsForChassisResult = {
    subscriptions: GraphQlSinglePage<
        Pick<Subscription, 'subscriptionId'> & {
            inUseBySubscriptions: GraphQlResultPage<RelatedSubscriptionForChassis>;
        }
    >;
};

export enum WfoServiceTicketListTab {
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED',
}

export enum IpamState {
    FREE,
    ALLOCATED,
    EXPIRED,
    PLANNED,
    RESERVED,
    SUSPEND,
}

// NMS

export type NmsNodeChassis = {
    nsoDeviceId: string;
    nodeLocation: string;
    maintenanceMode: boolean;
    chassis: {
        name: string;
        ports: NmsChassisPort[];
        id: number;
    };
};

export enum NmsChassisPortRowKind {
    AGGREGATE = 'AGGREGATE',
    CORELINK_MEMBER = 'CORELINK_MEMBER',
    PORT = 'PORT',
}

export type NmsChassisPort = {
    rowId: string;
    rowKind: NmsChassisPortRowKind;
    parentRowId: string | null;
    subscriptionId: string | null;
    status: NmsPortStatuses;
    speed: string | null;
    portId: number;
    patch: string | null;
    name: string;
    description: string | null;
    circuitId: number | null;
    maintenanceMode: boolean | null;
    product: {
        type: ProductType | null;
    };
};

export type NmsPortStatuses = {
    adminStatus?: NmsServiceStatus;
    operationalStatus?: NmsServiceStatus;
    txPower?: number;
    rxPower?: number;
    inTraffic?: number;
    outTraffic?: number;
};

export enum NmsPortDetailType {
    SERVICE_PORT = 'SERVICE_PORT',
    IRB_PORT = 'IRB_PORT',
    IP_CONFIG = 'IP_CONFIG',
    IP_PREFIXES = 'IP_PREFIXES',
}

export type NmsPortTableColumns = {
    rowId: string;
    rowKind: NmsChassisPortRowKind;
    parentRowId: string | null;
    subscriptionId: string | null;
    port: string;
    alarmSeverity?: string;
    status: NmsPortStatuses;
    description: string;
    patch: string;
    speed: string;
    productType: ProductType | null;
    isInMaintenanceMode: boolean;
};

export enum NmsChassisDetailTab {
    PORTS = 'ports',
    GENERAL = 'general',
    SERVICES = 'services',
    CUSTOMERS = 'customers',
    ALARMS = 'alarms',
}

export enum NmsServicesDetailTab {
    GENERAL = 'general',
    PORTS = 'ports',
    PLANNED_WORK = 'plannedWork',
}

export type NmsChassisSubscription = {
    node: NmsNodeChassis;
    product: Pick<ProductDefinition, 'tag'>;
} & Pick<
    Subscription,
    'description' | 'status' | 'subscriptionId' | 'note' | 'insync'
>;

export type NmsChassisInMaintenanceMode = Pick<
    Subscription,
    'description' | 'subscriptionId'
> & {
    node: NmsNodeChassis;
};

export type NmsChassisDetail = Pick<
    NmsChassisSubscription,
    'description' | 'subscriptionId' | 'status' | 'insync' | 'note'
> &
    GnmiChassisDetails;

export type NmsChassisListItem = {
    nsoDeviceId: string;
    location: string;
    nodeRole: string;
    maintenanceMode: boolean;
} & Pick<Subscription, 'description' | 'status' | 'subscriptionId' | 'note'> &
    Pick<GnmiChassisDetails, 'chassisType' | 'softwareVersion'>;

export type NmsService = Pick<
    Subscription,
    'subscriptionId' | 'startDate' | 'description' | 'note'
> & {
    product: Pick<ProductDefinition, 'productType'>;
    customer: Pick<Customer, 'shortcode'>;
};

export type NmsServiceListItem = Omit<
    NmsService,
    'product' | 'startDate' | 'status' | 'subscriptionId'
> & {
    productType: string;
    status: NmsServiceStatus;
    subscriptionId: Subscription['subscriptionId']; // We make it optional because it's not a column in the table, it's only used to create the link
};

export enum NmsServiceStatus {
    UP = 'UP',
    DOWN = 'DOWN',
    NOT_AVAILABLE = 'NA',
}

export type NmsCustomerPortTableColumns = Pick<
    NmsPortTableColumns,
    'port' | 'subscriptionId' | 'description' | 'patch' | 'speed'
> & {
    chassis: string;
    customerDescription: string;
    status: NmsServiceStatus;
    services: NmsPortService[];
};

export type NmsCustomerPortServicesColumns = NmsPortService & {
    status: NmsServiceStatus;
};

export type NmsServiceDetail = Omit<
    SubscriptionDetail,
    'productBlockInstances'
> & {
    productBlockInstances: NmsServiceProductBlockInstance[];
};

export type NmsServiceProductBlockInstance = Omit<
    ProductBlockInstance,
    'subscription'
> & {
    subscription: Pick<
        Subscription,
        'subscriptionId' | 'description' | 'customer'
    >;
};

export type NmsServiceProductBlock = NmsServiceProductBlockInstance & {
    title: string;
    productBlockName: ProductBlockName;
    children: NmsServiceProductBlock[];
    vlanId?: string;
};

export type GnmiChassisDetails = {
    softwareVersion?: string;
    chassisType?: string;
    ipv4Loopback?: string;
};

export type Sap = {
    vlanrange: string;
    serviceTag?: string;
    portSubscriptionId: string;
};

export type InUseBySubscription = {
    subscriptionId: string;
    description: string;
    saps: Sap[];
    inUseBy: string[];
};

export type SubscriptionWithInUseBySubscriptions = {
    subscriptionId: string;
    inUseBy: InUseBySubscription[];
};

// customerDescriptions is a map of customerIds to descriptions
// the customerIds can be from other customers than the subscription owner
// which can be the case when:
// - the subscription is related to a subscription of another customer
// - access is given to another customer through the subscription metadata
export type SubscriptionWithCustomerDescriptions = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'product' | 'note'
> & {
    customerDescriptions: Pick<
        CustomerDescriptions,
        'customerId' | 'description'
    >[];
};

export type SubscriptionsForCustomerResult = {
    customers: GraphQlSinglePage<{
        customerId: Customer['customerId'];
        subscriptions: GraphQlSinglePage<SubscriptionWithCustomerDescriptions>;
    }>;
};

export type SubscriptionsForCustomerResponse = {
    customerId: string;
    subscriptions: SubscriptionWithCustomerDescriptions[];
};

export type SubscriptionsForCustomerQueryVariables = {
    shortcode: string;
    numberOfSubscriptionsPerCustomer: number;
    filterSubscriptionBy?: GraphqlFilter<Subscription>[];
};

export enum ProductBlockName {
    ESI = 'SN8 L2VPN ESI',
    SAP = 'SN8 Service Attach Point',
    AGGSP = 'SN8 Aggregated Service Port',
    MSC = 'Service Port Multi Service Carrier SN8',
    SP = 'SN8 Service Port',
    IRB = 'SN8 IRB Service Port',
    NODE = 'Node',
    UNKNOWN = 'Unknown',
}

export type GroupedPlannedWork = {
    actualWork: NmsPlannedWork[];
    upcomingWork: NmsPlannedWork[];
    pastWork: NmsPlannedWork[];
};

export enum NmsWorkPeriod {
    ACTUAL_WORK,
    UPCOMING_WORK,
    PAST_WORK,
}

export type NmsWorkSection = {
    work: NmsPlannedWork[];
    workPeriod: NmsWorkPeriod;
    title: string;
    noWorkMessage: string;
};

export type NmsCustomerDescription = {
    customerId: string;
    description: string;
};
export type NmsPortService = {
    customerDescriptions: NmsCustomerDescription[];
    description: string;
    subscriptionId: string;
    vlanRange: string;
};
export type NmsCustomerPort = {
    subscriptionId: string;
    description: string;
    customerDescription: string;
    interface: string;
    nodeName: string;
    patch: string;
    physicalPort: string;
    services: NmsPortService[];
};

// RIPE Proxy

export type RipeData = Record<string, string | string[]>;

export enum AlarmServerity {
    NOT_CLASSIFIED = 'not_classified',
    INFORMATION = 'information',
    WARNING = 'warning',
    AVERAGE = 'average',
    HIGH = 'high',
    DISASTER = 'disaster',
}

export type ZabbixAlarmsColumns = {
    statusColorField?: string;
    alarmSeverity: AlarmServerity;
    acknowledged: boolean;
    openSince: string;
    problemDescription: string;
    note: string;
    interface?: string;
};

export interface ServicePort {
    subscription_id?: string;
    vlan?: string;
    bandwidth?: number;
    nonremovable?: boolean;
    modifiable?: boolean;
}

export enum PortMode {
    TAGGED = 'tagged',
    UNTAGGED = 'untagged',
    LINK_MEMBER = 'link_member',
}

export interface ImsPort {
    id: number;
    line_name: string;
    node: string;
    port: string;
    iface_type: string;
    patchposition: string;
    status: string;
}

export interface ImsNode {
    id: number;
    name: string;
    status: string;
}

export interface SortOption<nameStrings = string> {
    name: nameStrings;
    descending: boolean;
}

export interface IpPrefix {
    id: number;
    prefix: string;
    version: number;
}

export type FreeLirPrefixesResponse = {
    root_prefix: string;
    free_lir_prefixes: string[];
};

export interface IpBlock {
    id: number;
    prefix: string;
    ip_network: string;
    description: string;
    state: number;
    parent: number;
    version: number;
    parent_ipam_id: number;
    is_subnet: boolean;
    state_repr: string;
}

export type NodeSubscriptionOption = Pick<
    Subscription,
    'subscriptionId' | 'description'
>;

export interface NodeSubscriptionOptionsResult {
    subscriptions: GraphQlSinglePage<NodeSubscriptionOption>;
}

export type VlanRange = [number, number];

export const ipamStates = ['Free', 'Allocated', null, null, 'Reserved', null];

/** SURFwireless */

export enum WirelessLocationTab {
    JIRA = 'jira',
    ARUBA = 'aruba',
    COMPARISON = 'comparison',
}

// Mirrors the backend's derive_status() in wireless_ap_comparison/model.py.
export enum WirelessStatus {
    OK = 'OK',
    DIFFERENCES = 'DIFFERENCES',
    MISMATCH = 'MISMATCH',
    OFFLINE_APS = 'OFFLINE APS',
    NO_ARUBA = 'NO ARUBA',
    NO_ARUBA_SITE = 'NO ARUBA SITE',
    NO_ARUBA_TENANT = 'NO ARUBA TENANT',
    ERROR = 'ERROR',
}

export type WirelessLocationSummary = Pick<
    Subscription,
    'subscriptionId' | 'description' | 'insync'
> & {
    // Absent on a subscription that is not a SurfWirelessSubscription, which the inline fragment
    // in the query cannot rule out at the type level.
    wifiLocation?: {
        locationName: string;
        apVendorName: string;
        managed: boolean;
        jiraLocationId: string;
    };
};

export type WirelessJiraLocation = {
    jiraLocationId: string;
    name: string;
    address: string;
    city: string;
    locationRef: string;
    institute: string;
};

export type WirelessArubaSite = {
    id: string;
    name: string;
    address: string | null;
    city: string | null;
};

export type WirelessJiraAccessPoint = {
    key: string;
    name: string;
    model: string;
    brand: string;
    serial: string;
    ciStatus: string;
    firmwareVersion: string;
    supplier: string;
};

export type WirelessArubaAccessPoint = {
    serial: string;
    name: string;
    model: string;
    status: string;
    siteName: string;
    lastSeenAt: string;
    uptimeMillis: number | null;
    isOnline: boolean;
};

// Mirrors merge_match_status() in the backend's wireless_ap_comparison/model.py.
export enum WirelessMatchStatus {
    OK = 'OK',
    NAME_MISMATCH = 'NAME MISMATCH',
    ARUBA_ONLY = 'ARUBA ONLY',
    JIRA_ONLY = 'JIRA ONLY',
}

// One serial as Jira and Aruba each record it; the side that lacks it has empty fields.
export type WirelessAccessPointComparison = {
    serial: string;
    arubaName: string;
    arubaStatus: string;
    arubaSite: string;
    jiraName: string;
    jiraKey: string;
    jiraCiStatus: string;
    matchStatus: WirelessMatchStatus;
};

export type WirelessLocation = {
    subscriptionId: string;
    description: string;
    insync: boolean;
    vendor: string;
    managed: boolean;
    imsLocationCode: string;
    status: WirelessStatus;
    notes: string[];
    jiraLocation: WirelessJiraLocation | null;
    matchedArubaSite: WirelessArubaSite | null;
    // null and [] mean different things: null is "that system was not consulted", [] is
    // "consulted, holds nothing here". Rendering them alike reports missing data as zero.
    jiraAccessPoints: WirelessJiraAccessPoint[] | null;
    arubaAccessPoints: WirelessArubaAccessPoint[] | null;
    // null unless both sides were consulted.
    comparison: WirelessAccessPointComparison[] | null;
};

export type WirelessUnassignedAccessPoints = {
    // null when Aruba was not consulted (no tenant, Aruba Central unreachable); notes say why.
    accessPoints: WirelessArubaAccessPoint[] | null;
    notes: string[];
};

export enum WirelessCacheTags {
    aruba = 'wirelessAruba',
}
