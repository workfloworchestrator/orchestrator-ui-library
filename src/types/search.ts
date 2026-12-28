import type { DefaultOperatorName } from 'react-querybuilder';

export enum EntityKind {
  SUBSCRIPTION = 'SUBSCRIPTION',
  PRODUCT = 'PRODUCT',
  WORKFLOW = 'WORKFLOW',
  PROCESS = 'PROCESS',
  PRODUCT_BLOCK = 'PRODUCT_BLOCK',
  RESOURCE_TYPE = 'RESOURCE_TYPE',
  SCHEDULE = 'SCHEDULE',
}

export enum QueryCombinator {
  AND = 'and',
  OR = 'or',
}

/** react-querybuilder operator names used by the search filters. */
export enum QueryOperator {
  EQUALS = '=',
  NOT_EQUALS = '!=',
  LESS_THAN = '<',
  LESS_THAN_OR_EQUAL = '<=',
  GREATER_THAN = '>',
  GREATER_THAN_OR_EQUAL = '>=',
  BETWEEN = 'between',
  CONTAINS = 'contains',
  DOES_NOT_CONTAIN = 'doesNotContain',
  DOES_NOT_BEGIN_WITH = 'doesNotBeginWith',
  DOES_NOT_END_WITH = 'doesNotEndWith',
  IS_NULL = 'null',
  IS_NOT_NULL = 'notNull',
}

// Compile-time guard: every QueryOperator value must be a react-querybuilder operator name (DefaultOperatorName).
type AssertIsRqbOperator<T extends DefaultOperatorName> = T;
export type RqbQueryOperator = AssertIsRqbOperator<`${QueryOperator}`>;

export enum RetrieverType {
  Auto = 'auto',
  Fuzzy = 'fuzzy',
  Semantic = 'semantic',
  Hybrid = 'hybrid',
}

/** What matched a field: a text retriever for a match on the search text, or structured for a match on a filter. */
export type MatchingFieldRetriever = 'fuzzy' | 'semantic' | 'hybrid' | 'structured';

export interface MatchingField {
  text: string;
  path: string;
  highlightIndices: [number, number][] | null;
  /** Empty with orchestrator-core before 5.7.0, which did not report it. */
  retriever?: MatchingFieldRetriever | null;
}

export interface SearchResult {
  entity_id: string;
  entity_type: EntityKind;
  entity_title: string;
  score: number;
  perfect_match: number;
  matchingFields?: MatchingField[] | null;
  response_columns: Record<string, string | number | null>;
}

/** Paginated search results */
export type PaginatedSearchResults = {
  data: SearchResult[];
  cursor: {
    total_items: number;
    start_cursor: number;
    end_cursor: number;
  } | null;
  page_info: {
    has_next_page: boolean;
    next_page_cursor: string | null;
  };
  search_metadata: {
    search_type: string | null;
    description: string | null;
  };
};

/** ---------- PathFilter & condition types ---------- */

export type DateRange = {
  from: string;
  to: string;
};

export type DateEqFilter = { op: 'eq'; value: string };
export type DateNeqFilter = { op: 'neq'; value: string };
export type DateLtFilter = { op: 'lt'; value: string };
export type DateLteFilter = { op: 'lte'; value: string };
export type DateGtFilter = { op: 'gt'; value: string };
export type DateGteFilter = { op: 'gte'; value: string };
export type DateBetweenFilter = { op: 'between'; value: DateRange };
export type DateIsNullFilter = { op: 'is_null' };
export type DateIsNotNullFilter = { op: 'is_not_null' };

export type StrEqFilter = { op: 'eq'; value: string };
export type StrNeFilter = { op: 'ne'; value: string };

export type LtreeDescendantFilter = { op: 'is_descendant'; value: string };
export type LtreeAncestorFilter = { op: 'is_ancestor'; value: string };
export type LtreeMatchesFilter = { op: 'matches_lquery'; value: string };

export type PathFilter = {
  path: string;
  condition:
    | DateEqFilter
    | DateNeqFilter
    | DateLtFilter
    | DateLteFilter
    | DateGtFilter
    | DateGteFilter
    | DateBetweenFilter
    | DateIsNullFilter
    | DateIsNotNullFilter
    | StrEqFilter
    | StrNeFilter
    | LtreeDescendantFilter
    | LtreeAncestorFilter
    | LtreeMatchesFilter;
};

export interface OperatorDisplay {
  symbol: string;
  description: string;
}

export enum OperatorDescription {
  EQUALS = 'equals',
  NOT_EQUALS = 'not equals',
  LESS_THAN = 'less than',
  LESS_THAN_OR_EQUAL = 'less than or equal to',
  GREATER_THAN = 'greater than',
  GREATER_THAN_OR_EQUAL = 'greater than or equal to',
  BETWEEN = 'between (range)',
  HAS_COMPONENT = 'has component',
  NOT_HAS_COMPONENT = 'does not have component',
  CONTAINS = 'contains',
  DOES_NOT_CONTAIN = 'does not contain',
}

/** Operator names as the search API reports them in the operators list of a path. */
export enum SearchOperator {
  EQUALS = 'eq',
  NOT_EQUALS = 'neq',
  LESS_THAN = 'lt',
  LESS_THAN_OR_EQUAL = 'lte',
  GREATER_THAN = 'gt',
  GREATER_THAN_OR_EQUAL = 'gte',
  BETWEEN = 'between',
  HAS_COMPONENT = 'has_component',
  NOT_HAS_COMPONENT = 'not_has_component',
  LIKE = 'like',
  NOT_REGEXP = 'not_regexp',
}

export const OPERATOR_MAP: Record<SearchOperator, OperatorDisplay> = {
  [SearchOperator.EQUALS]: { symbol: '=', description: OperatorDescription.EQUALS },
  [SearchOperator.NOT_EQUALS]: { symbol: '≠', description: OperatorDescription.NOT_EQUALS },
  [SearchOperator.LESS_THAN]: { symbol: '<', description: OperatorDescription.LESS_THAN },
  [SearchOperator.LESS_THAN_OR_EQUAL]: { symbol: '≤', description: OperatorDescription.LESS_THAN_OR_EQUAL },
  [SearchOperator.GREATER_THAN]: { symbol: '>', description: OperatorDescription.GREATER_THAN },
  [SearchOperator.GREATER_THAN_OR_EQUAL]: { symbol: '≥', description: OperatorDescription.GREATER_THAN_OR_EQUAL },
  [SearchOperator.BETWEEN]: { symbol: '⟷', description: OperatorDescription.BETWEEN },
  [SearchOperator.HAS_COMPONENT]: { symbol: '✓', description: OperatorDescription.HAS_COMPONENT },
  [SearchOperator.NOT_HAS_COMPONENT]: { symbol: '✗', description: OperatorDescription.NOT_HAS_COMPONENT },
  [SearchOperator.LIKE]: { symbol: '∋', description: OperatorDescription.CONTAINS },
  [SearchOperator.NOT_REGEXP]: { symbol: '∌', description: OperatorDescription.DOES_NOT_CONTAIN },
};

type ActionType = 'select';

type BaseSearchParameters = {
  query?: string | null;

  filters?: PathFilter[] | Filter | null;

  action: ActionType;
};

export type SubscriptionSearchParameters = BaseSearchParameters & {
  entity_type: 'SUBSCRIPTION';
};

export type ProductSearchParameters = BaseSearchParameters & {
  entity_type: 'PRODUCT';
};

export type WorkflowSearchParameters = BaseSearchParameters & {
  entity_type: 'WORKFLOW';
};

export type ProcessSearchParameters = BaseSearchParameters & {
  entity_type: 'PROCESS';
};

export type AnySearchParameters =
  SubscriptionSearchParameters | ProductSearchParameters | WorkflowSearchParameters | ProcessSearchParameters;

export type Condition = {
  path: string;
  value_kind?: string;
  condition: { op: string; value?: unknown };
};

export type Filter = {
  op: 'AND' | 'OR';
  children: Array<Filter | Condition>;
};

export type value_schema = {
  kind: 'string' | 'number' | 'datetime' | 'boolean' | 'object' | 'none';
  format?: string;
  fields?: Record<string, value_schema>;
};

export type PathLeaf = {
  name: string;
  ui_types: string[];
  paths?: string[];
};

export type PathAutocompleteResponse = {
  leaves: PathLeaf[];
  components: PathLeaf[];
};

export type PathDataType = 'string' | 'number' | 'datetime' | 'boolean' | 'component';

export type PathInfo = {
  path: string;
  type: PathDataType;
  operators: string[];
  value_schema: Record<string, value_schema>;
  example_values?: string[];
  group: 'leaf' | 'component';
  displayLabel?: string;
  ui_types?: string[];
  fullPath?: string;
  availablePaths?: string[];
  pathCount?: number;
};

/** ---------- Agent visualization types ---------- */

export type ResultRow = {
  group_values: Record<string, string>;
  aggregations: Record<string, number>;
};

export type SearchMetadata = {
  search_type: string;
  description?: string;
};

export enum VisualizationType {
  PIE = 'pie',
  LINE = 'line',
  TABLE = 'table',
}

export type QueryResultsData = {
  results: ResultRow[];
  total_results: number;
  metadata: SearchMetadata;
  visualization_type: {
    type: VisualizationType;
  };
};

export type QueryArtifact = {
  query_id: string;
  total_results: number;
  visualization_type: {
    type: VisualizationType;
  };
  description: string;
};

export type ExportArtifact = {
  query_id: string;
  download_url: string;
  description: string;
};

export type ResultColumToPropertyMap<T> = Map<string, keyof T>;
export type FieldToOperatorMap = Map<string, string[]>;

export type WfoQueryBuilderContext = {
  onFieldSelected: (field: string, operators: string[], pathInfo?: PathInfo) => void;
  fieldPathInfoMap: Map<string, PathInfo>;
  useAdvancedNestedSearch: boolean;
  entityKind: EntityKind;
};
