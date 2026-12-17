import { ReactNode } from 'react';

import { FormUserPermissions, InputForm } from './forms';

export type Nullable<T> = T | null;

type GenericResponse = { [key: string]: unknown };

export type StringifyObject<T extends object> = {
  [key in keyof T]: string;
};

export type FieldValue = {
  field: string;
  value: string | number | boolean | null;
};

export type RenderableFieldValue = {
  field: string;
  value: FieldValue['value'] | ReactNode;
};

export enum EngineStatus {
  RUNNING = 'RUNNING',
  PAUSING = 'PAUSING',
  PAUSED = 'PAUSED',
  UNKNOWN = 'UNKNOWN',
}

export enum WorkerTypes {
  CELERY = 'CELERY',
  THREAD = 'THREAD',
}

export type Customer = {
  fullname: string;
  customerId: string;
  shortcode: string;
};

export type CustomerWithSubscriptionCount = Customer & {
  subscriptions: {
    pageInfo: {
      totalItems: number;
    };
  };
};

export type InUseByRelation = {
  subscription_instance_id: string;
  subscription_id: string;
};

export type ProductBlockInstance = {
  id: number;
  subscriptionInstanceId: string;
  parent: Nullable<number>;
  productBlockInstanceValues: FieldValue[];
  inUseByRelations: InUseByRelation[];
  subscription: Pick<Subscription, 'subscriptionId' | 'description'>;
};

export type ProductBlockInstanceForDropdown = Omit<ProductBlockInstance, 'inUseByRelations'>;

export interface ResourceTypeDefinition {
  description: string;
  resourceType: string;
  resourceTypeId: string;
  productBlocks: ProductBlockDefinition[];
}

export interface ProductBlockDefinition {
  productBlockId: string;
  name: string;
  tag: string;
  description: string;
  status: ProductLifecycleStatus;
  createdAt: string;
  endDate: string | null;
  resourceTypes: ResourceTypeDefinition[];
  dependsOn: ProductBlockDefinition[];
}

export enum ProductLifecycleStatus {
  ACTIVE = 'active',
  PRE_PRODUCTION = 'pre production',
  PHASE_OUT = 'phase out',
  END_OF_LIFE = 'end of life',
}

export enum BadgeType {
  WORKFLOW = 'workflow',
  FIXED_INPUT = 'fixed_input',
  RESOURCE_TYPE = 'resource_type',
  PRODUCT_BLOCK = 'product_block',
  PRODUCT_BLOCK_TAG = 'product_block_tag',
  PRODUCT_TAG = 'product_tag',
  PRODUCT = 'product',
  TASK = 'task',
}

export interface FixedInputDefinition {
  fixedInputId: string;
  name: string;
  value: string;
  productId: string;
  createdAt: string;

  // Display only?
  description: string;
  required: boolean;
}

export interface TreeBlock extends ProductBlockInstance {
  icon: string;
  label: string | number | boolean;
  callback: () => void;
  children: TreeBlock[];
  isOutsideCurrentSubscription: boolean;
}

export interface ProductDefinition {
  productId: string;
  name: string;
  description: string;
  tag: string;
  createdAt: string;
  productType: string;
  status: ProductLifecycleStatus;
  productBlocks: Pick<ProductBlockDefinition, 'name'>[];
  fixedInputs: Pick<FixedInputDefinition, 'name' | 'value'>[];
}

export type ProductsSummary = Pick<ProductDefinition, 'name'> & SubscriptionsResult<never>;

export enum WorkflowTarget {
  CREATE = 'CREATE',
  MODIFY = 'MODIFY',
  TERMINATE = 'TERMINATE',
  SYSTEM = 'SYSTEM',
  VALIDATE = 'VALIDATE',
  RECONCILE = 'RECONCILE',
}

export type Process = {
  workflowName: string;
  lastStep: string;
  lastStatus: ProcessStatus;
  workflowTarget: WorkflowTarget;
  product?: {
    name: string;
    tag: string;
  };
  customer: {
    fullname: string;
    shortcode: string;
  };
  createdBy: string;
  assignee: string;
  processId: string;
  startedAt: string;
  lastModifiedAt: string;
  isTask: boolean;
  subscriptions: {
    page: Pick<Subscription, 'subscriptionId' | 'description'>[];
  };
  note: string | null;
  userPermissions?: FormUserPermissions;
};

// These step statusses match the ones in the backend
export enum StepStatus {
  FORM = 'form', // Only this one is frontend only
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending',
  RUNNING = 'running',
  SKIPPED = 'skipped',
  SUSPEND = 'suspend',
  WAITING = 'waiting',
  AWAITING_CALLBACK = 'awaiting_callback',
  ABORT = 'abort',
  COMPLETE = 'complete',
}

export interface ProcessDetail {
  processId: Process['processId'];
  lastStatus: Process['lastStatus'];
  createdBy: Process['createdBy'];
  startedAt: Process['startedAt'];
  lastStep: string;
  form?: InputForm; // If there is a step that contains a form, this is the form
  lastModifiedAt: Process['lastModifiedAt'];
  workflowName: string;
  isTask: boolean;
  steps: Step[];
  traceback: string | null;
  userPermissions: FormUserPermissions;
  subscriptions: {
    page: {
      product: Pick<ProductDefinition, 'name'>;
      description: Subscription['description'];
      subscriptionId: Subscription['subscriptionId'];
    }[];
  };
  customer: {
    fullname: string;
  };
  note: string | null;
}

// From backend
export enum ProcessStatus {
  CREATE = 'create', // Frontend only
  CREATED = 'created',
  RUNNING = 'running',
  SUSPENDED = 'suspended',
  WAITING = 'waiting',
  AWAITING_CALLBACK = 'awaiting_callback',
  ABORTED = 'aborted',
  FAILED = 'failed',
  RESUMED = 'resumed',
  API_UNAVAILABLE = 'api_unavailable',
  INCONSISTENT_DATA = 'inconsistent_data',
  COMPLETED = 'completed',
}

export const ProcessDoneStatuses = [ProcessStatus.COMPLETED, ProcessStatus.ABORTED];

// 'ProcessStatus.CREATE' only exists in the frontend.
export const ProcessActiveStatuses = Object.values(ProcessStatus).filter(
  (status) => status !== ProcessStatus.CREATE && !ProcessDoneStatuses.includes(status),
);

export const ProcessRetryableStatuses = [
  ProcessStatus.FAILED,
  ProcessStatus.API_UNAVAILABLE,
  ProcessStatus.INCONSISTENT_DATA,
  ProcessStatus.WAITING,
];

export interface StepState {
  [index: string]: object | boolean | string | number | [];
}

export interface EmailAddress {
  name: string;
  email: string;
}

export interface EmailState {
  to: EmailAddress[];
  cc: EmailAddress[];
  message: string;
  subject: string;
}

export interface Step {
  name: string;
  status: StepStatus;
  stepId: string; // sic backend
  state: StepState | undefined;
  stateDelta: StepState;
  started: string;
  completed: string;
  createdBy: string;
  importance?: StepImportance;
}

// Importance of a step as defined in the backend @step decorator
export enum StepImportance {
  HIGH = 'high',
  DEFAULT = 'default',
  LOW = 'low',
}

// The global detail level selected in the step list header
export enum StepDetailLevel {
  HIGH = 'high',
  STANDARD = 'standard',
  MINIMAL = 'minimal',
}

// How a single step card is presented in the step list
export enum StepPresentation {
  HIGH = 'high',
  STANDARD = 'standard',
  MINIMAL = 'minimal',
}

export interface WorkflowDefinition {
  workflowId: string;
  name: string;
  description: string;
  target: WorkflowTarget;
  isTask: boolean;
  isAllowed: boolean;
  products: Pick<ProductDefinition, 'tag' | 'productId' | 'name'>[];
  createdAt: string;
}

export interface TaskDefinition {
  workflowId: string;
  name: string;
  description: string;
  target: WorkflowTarget;
  isTask: boolean;
  products: Pick<ProductDefinition, 'tag' | 'productId' | 'name'>[];
  createdAt: string;
}

export type State = Record<string, unknown>;

// A schedule as the search index and the scheduledTasks resolver report it
export interface ScheduledTaskDefinition {
  id: string;
  name: string;
  nextRunTime: string;
  trigger: string;
  workflowId: string;
  workflowName: string;
  subscriptionId: string | null;
  subscriptionDescription: string | null;
  formInputs: State[];
}

//// Utility types

export enum ScheduleFrequency {
  RECURRING = 'RECURRING',
  ONCE = 'ONCE',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export type GraphQLSort<Type> = {
  field: keyof Type;
  order: SortOrder;
};

export type GraphqlFilter<Type> = {
  field: keyof Type;
  value: string;
};

export type FetchFilter<Type> = GraphqlFilter<Type>;

export type GraphqlQueryVariables<Type> = {
  first?: number;
  after?: number;
  sortBy?: GraphQLSort<Type>;
  filterBy?: GraphqlFilter<Type>[];
  query?: string;
};

export type GraphQLPageInfo = {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: number | null;
  totalItems: number;
  endCursor: number | null;
  sortFields: string[];
  filterFields: string[];
};

export type BaseGraphQlResult = {
  pageInfo: GraphQLPageInfo;
};

export interface SubscriptionsResult<T = Subscription> {
  subscriptions: GraphQlResultPage<T>;
}
export interface ProductDefinitionsResult<T = ProductDefinition> {
  products: GraphQlResultPage<T>;
}
export interface SubscriptionDropdownOptionsResult {
  subscriptions: GraphQlSinglePage<SubscriptionDropdownOption>;
}

export interface SubscriptionDetailResult {
  subscriptions: GraphQlResultPage<SubscriptionDetail>;
}

export interface ScheduledTasksDefinitionsResult<T = ScheduledTaskDefinition> {
  scheduledTasks: GraphQlResultPage<T>;
}
export interface StartProcessStep {
  name: Step['name'];
}

export interface ProcessStepsResult {
  workflows: GraphQlSinglePage<{ steps: StartProcessStep[] }>;
}

export interface ProcessListResult<T = Process> {
  processes: GraphQlResultPage<T>;
}

export interface ProcessesDetailResult {
  processes: GraphQlSinglePage<ProcessDetail>;
}

export type ProcessDetailResultRaw = {
  subscription?: object;
  subscription_id?: string;
  current_state: {
    subscription?: {
      subscription_id?: string;
    } & GenericResponse;
    __old_subscriptions__?: GenericResponse;
  } & GenericResponse;
} & GenericResponse;

export interface CustomersResult {
  customers: GraphQlSinglePage<Customer>;
}

export interface CustomersWithSubscriptionCountResult {
  customers: GraphQlSinglePage<CustomerWithSubscriptionCount>;
}

export interface WorkflowDefinitionsResult<T = WorkflowDefinition> {
  workflows: GraphQlResultPage<T>;
}

export interface StartOptionsResult<T> {
  workflows: GraphQlSinglePage<T>;
}

export interface RelatedSubscriptionsResult {
  subscriptions: GraphQlSinglePage<
    Pick<Subscription, 'subscriptionId'> & {
      inUseBySubscriptions: GraphQlResultPage<RelatedSubscription>;
    }
  >;
}

export interface InUseByRelationsDetailResult {
  subscriptions: GraphQlSinglePage<InUseByRelationDetail>;
}

export type StartComboBoxOption = {
  /** Stable key of the option in the list. */
  id: string;
  data: {
    workflowName: string;
    productId?: string;
  };
  label: string;
  /** Text matched by the search field instead of the label, e.g. to also find a product by its name */
  searchableLabel?: string;
  /** Renders the option as a non-selectable group heading */
  isGroupLabel?: boolean;
  disabled?: boolean;
  title?: string;
};

export interface GraphQlResultPage<T> {
  page: T[];
  pageInfo: GraphQLPageInfo;
}

export interface GraphQlSinglePage<T> {
  page: T[];
}

export interface CacheOption {
  value: string;
  label: string;
}

export type CacheNames = { [key: string]: string };

export type EnvironmentVariable = {
  env_name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  env_value: any;
};

export type EnvironmentVariables = {
  name: string;
  variables: EnvironmentVariable[];
};

export enum Locale {
  enGB = 'en-GB',
  nlNL = 'nl-NL',
}

export enum SubscriptionStatus {
  INITIAL = 'initial',
  ACTIVE = 'active',
  MIGRATING = 'migrating',
  DISABLED = 'disabled',
  TERMINATED = 'terminated',
  PROVISIONING = 'provisioning',
}

export type Subscription = {
  subscriptionId: string;
  description: string;
  note: string | null;
  startDate: string | null;
  endDate: string | null;
  insync: boolean;
  status: SubscriptionStatus;
  product: Pick<ProductDefinition, 'name' | 'tag' | 'productType'>;
  productBlockInstances: ProductBlockInstance[];
  customer: Pick<Customer, 'customerId' | 'fullname' | 'shortcode'>;
  metadata: object;
};

export type SubscriptionDropdownOption = {
  description: Subscription['description'];
  subscriptionId: Subscription['subscriptionId'];
  product: Pick<ProductDefinition, 'tag' | 'productId'>;
  customer: Pick<Customer, 'fullname' | 'customerId'>;
  productBlockInstances: ProductBlockInstanceForDropdown[];
  fixedInputs: FieldValue[];
  tag: string;
  status: SubscriptionStatus;
  inUseBySubscriptions: {
    pageInfo: Pick<GraphQLPageInfo, 'totalItems'>;
  };
};

export type CustomerDescriptions = {
  id: string;
  subscriptionId: string;
  description: string;
  customerId: string;
};

export type MetadataDescriptionParams = {
  id: string;
  description: string;
};

export type ProcessPatchParams = {
  id: string;
  note: string | null;
};

export type ProcessBulkAction = 'resume' | 'abort' | 'delete' | 'note';

export type ProcessBulkParams = {
  action: ProcessBulkAction;
  processIds: string[];
  note?: string | null;
};

export type ProcessBulkItemResult = {
  process_id: string;
  success: boolean;
  error: string | null;
};

export type ProcessBulkResult = {
  action: ProcessBulkAction;
  count: number;
  results: ProcessBulkItemResult[];
};

export type MetadataStatusParams = {
  id: string;
  status: ProductLifecycleStatus;
};

export type SubscriptionDetail = {
  subscriptionId: string;
  description: string;
  insync: boolean;
  note: string;
  fixedInputs: FieldValue[];
  product: Pick<
    ProductDefinition,
    'createdAt' | 'name' | 'status' | 'description' | 'tag' | 'productType' | 'productId'
  > & {
    endDate: string;
  };
  endDate: string;
  startDate: string;
  status: SubscriptionStatus;
  metadata: object;
  productBlockInstances: ProductBlockInstance[];

  customerId?: string | null;
  customer?: Customer;
  customerDescriptions: CustomerDescriptions[];

  externalServices?: ExternalService[];

  processes?: GraphQlSinglePage<SubscriptionDetailProcess>;
};

export type SubscriptionDetailProcess = Pick<
  Process,
  'processId' | 'lastStatus' | 'startedAt' | 'createdBy' | 'workflowTarget' | 'workflowName' | 'isTask' | 'note'
>;

export type RelatedSubscription = Pick<
  Subscription,
  'subscriptionId' | 'description' | 'status' | 'startDate' | 'insync'
> & {
  product: Pick<ProductDefinition, 'tag'>;
  customer: Pick<Customer, 'fullname'>;
};

export type InUseByRelationDetail = Pick<Subscription, 'subscriptionId' | 'description'> & {
  product: Pick<ProductDefinition, 'name'>;
};

export type ExternalService = {
  externalServiceKey: string;
  externalServiceId: string;
  externalServiceData: object;
};

export type WfoTreeNodeMap = { [key: number]: TreeBlock };

export enum ToastTypes {
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS',
}
export type Toast = {
  id: string;
  [key: string]: unknown;
};
export enum Environment {
  DEVELOPMENT = 'Development',
  PRODUCTION = 'Production',
}

export type StartWorkflowLabel = 'name' | 'description';

export type StartWorkflowGroups = Record<string, string[]>;

export type OrchestratorConfig = {
  environmentName: Environment | string;
  orchestratorWebsocketUrl: string;
  orchestratorApiBaseUrl: string;
  graphqlEndpointCore: string;
  workflowInformationLinkUrl: string;
  authActive: boolean;
  useWebSockets: boolean;
  useThemeToggle: boolean;
  showWorkflowInformationLink: boolean;
  showWorkflowUserGuide: boolean;
  expandWorkflowUserGuideOnStart: boolean;
  enableSupportMenuItem: boolean;
  supportMenuItemUrl: string;
  enableAoStackStatus: boolean;
  aoStackStatusUrl: string;
  startWorkflowFilters: string[] | undefined;
  /** Shows the "Classic | New (beta)" layout switch on the start-workflow and process detail pages. Default: off, classic layout only. */
  showBetaWorkflowLayoutToggle?: boolean;
  /** Product field shown in the "New subscription" dropdown. Defaults to 'name'. */
  startWorkflowLabel?: StartWorkflowLabel;
  /**
   * Groups the "New subscription" dropdown under headings: group heading -> product names.
   * Groups are shown in key order, products not listed are shown in a trailing group.
   * Defaults to a flat list.
   */
  startWorkflowGroups?: StartWorkflowGroups;
  /**
   * Restores the pydantic-forms behavior from before 4.x, where form properties without a value
   * (no default, or null as default) were not submitted to the backend. Defaults to false.
   */
  pydanticFormsLegacyNullHandling?: boolean;
  /**
   * The WFO agent's AG-UI route as the browser reaches it (`https://agent.example/agui/`, or `/agui/` behind
   * a proxy on the page's origin). When set, the agent's chat popup is shown on every page.
   */
  orchestratorAgentUrl?: string;
  /**
   * Tells the agent which page the person is looking at (the page kind, the IDs of the entities shown, the paging;
   * never a URL or filter text) and shows the "ask the agent" buttons and chat chips. Default: on. Set it to false
   * when an app routes its pages differently: nothing is published or sent then, and the chat itself still works.
   */
  orchestratorAgentPageContext?: boolean;
};

export enum ColorModes {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  AUTO = 'AUTO',
}

export interface SubscriptionRelation {
  subscription_id: string;
  subscription_description: string;
}

// TODO: remove locked_relations and unterminated_in_use_by_subscriptions (UUID-only fields) when orchestrator-core 6.0.0 is released and only use the _detail variants
export interface SubscriptionAction {
  name: string;
  description: string;
  reason?: string;
  usable_when?: string[];
  locked_relations?: string[];
  locked_relations_detail?: SubscriptionRelation[];
  unterminated_in_use_by_subscriptions?: string[];
  unterminated_in_use_by_subscriptions_detail?: SubscriptionRelation[];
  status?: string;
  action?: string;
}

export type SubscriptionActions = {
  reason?: string;
  locked_relations?: string[];
  locked_relations_detail?: SubscriptionRelation[];
  [WorkflowTarget.MODIFY]: SubscriptionAction[];
  [WorkflowTarget.TERMINATE]: SubscriptionAction[];
  [WorkflowTarget.SYSTEM]: SubscriptionAction[];
  [WorkflowTarget.VALIDATE]: SubscriptionAction[];
  [WorkflowTarget.RECONCILE]: SubscriptionAction[];
};

export enum CacheTagType {
  workerStatus = 'workerStatus',
  engineStatus = 'engineStatus',
  processes = 'processes',
  processStatusCounts = 'processStatusCounts',
  subscriptions = 'subscriptions',
  scheduledTasks = 'scheduledTags',
  metadataProducts = 'metadataProducts',
  metadataProductBlocks = 'metadataProductBlocks',
  metadataResourceTypes = 'metadataResourceTypes',
}

export interface MappedVersion {
  orchestratorUiVersion: string;
  minimumOrchestratorCoreVersion: string;
  changes: string;
}

export interface Option<ValueType = string> {
  value: ValueType;
  label: string;
}

export type CacheTag = { type: CacheTagType; id?: string };

export const CACHETAG_TYPE_LIST = 'LIST';

export enum TaskType {
  DATE = 'date',
  INTERVAL = 'interval',
  CRON = 'cron',
}

export enum Intervals {
  ONE_HOUR = '1hour',
  TWO_HOURS = '2hours',
  FOUR_HOURS = '4hours',
  TWELVE_HOURS = '12hours',
  TWENTY4_HOURS = '24hours',
  ONE_WEEK = '1week',
  TWO_WEEKS = '2weeks',
  ONE_MONTH = '1months',
}
