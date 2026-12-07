import type { AgentContext } from '@orchestrator-ui/orchestrator-agent-chat';

import { EntityKind } from '@/types/search';

/**
 * The page the person is looking at, for the WFO agent: one AG-UI context entry, `wfo_page`, with a JSON value.
 *
 * Only typed values go in: the page kind and tab (enums), entity IDs (UUIDs), paging numbers, a "filtered" flag and,
 * on a start form, the workflow's name (`^[a-z0-9_]{1,100}$`). Never a URL, query string, filter text, sort field,
 * label or description: those are free text anyone can put in a link, and the agent would read them. Every value
 * comes from data the page loaded and shows, never from the URL. The agent validates the entry again and drops it
 * when anything does not match, so this mirrors its schema: anything invalid here sends nothing at all.
 */

export const WFO_PAGE_CONTEXT_DESCRIPTION = 'wfo_page';
export const WFO_PAGE_CONTEXT_VERSION = 1;
export const WFO_PAGE_MAX_IDS_PER_KIND = 100;
export const WFO_PAGE_MAX_IDS_TOTAL = 200;

export const wfoAgentPageKinds = [
  'start',
  'subscriptions',
  'subscription',
  'workflows',
  'workflow',
  'tasks',
  'task',
  'new_workflow',
  'new_task',
  'metadata',
  'settings',
] as const;
export type WfoAgentPageKind = (typeof wfoAgentPageKinds)[number];

/** The list tabs, as the list pages resolve them (workflows and tasks: active/completed; subscriptions: all four). */
export const wfoAgentTabs = ['ACTIVE', 'COMPLETED', 'TERMINATED', 'TRANSIENT', 'ALL'] as const;
export type WfoAgentTab = (typeof wfoAgentTabs)[number];

/** Core's `EntityType`: the search's `EntityKind`, plus `SCHEDULE`, which the search endpoints do not have. */
export type WfoAgentEntityKind = `${EntityKind}` | 'SCHEDULE';
export const wfoAgentEntityKinds: readonly WfoAgentEntityKind[] = [...Object.values(EntityKind), 'SCHEDULE'];

/** The entity a detail page shows. */
export type WfoAgentFocus = {
  kind: WfoAgentEntityKind;
  id: string;
};

/** The entities of one kind a page shows, in display order. */
export type WfoAgentVisible = {
  kind: WfoAgentEntityKind;
  ids: string[];
};

/** An open start form: the workflow it starts and the subscription it is for. Never the values typed in it. */
export type WfoAgentForm = {
  workflow: string;
  subscriptionId?: string;
};

/** What a page publishes with `useWfoAgentPage`. */
export type WfoAgentPage = {
  page: WfoAgentPageKind;
  activeTab?: WfoAgentTab;
  focus?: WfoAgentFocus;
  visible?: WfoAgentVisible[];
  /** A search filter is applied; the text itself is never sent. */
  filtered?: boolean;
  pageIndex?: number;
  pageSize?: number;
  totalItems?: number;
  form?: WfoAgentForm;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WORKFLOW_NAME_PATTERN = /^[a-z0-9_]{1,100}$/;
const MAX_PAGE_INDEX = 1_000_000;
const MAX_PAGE_SIZE = 1_000;
const MAX_TOTAL_ITEMS = 1_000_000_000;

class InvalidPage extends Error {}

function check(condition: boolean): asserts condition {
  if (!condition) throw new InvalidPage();
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** An object with only the given keys (an `undefined` value counts as absent). */
const checkObject = (value: unknown, keys: readonly string[]): Record<string, unknown> => {
  check(isObject(value));
  check(Object.keys(value).every((key) => keys.includes(key) || value[key] === undefined));
  return value;
};

const checkOneOf = <T extends string>(value: unknown, allowed: readonly T[]): T => {
  const match = allowed.find((candidate) => candidate === value);
  check(match !== undefined);
  return match;
};

const checkUuid = (value: unknown): string => {
  check(typeof value === 'string' && UUID_PATTERN.test(value));
  return value.toLowerCase();
};

const checkInteger = (value: unknown, min: number, max: number): number => {
  check(typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max);
  return value;
};

const optional = <T>(value: unknown, validate: (value: unknown) => T): T | undefined =>
  value === undefined ? undefined : validate(value);

const toFocus = (value: unknown): WfoAgentFocus => {
  const focus = checkObject(value, ['kind', 'id']);
  return { kind: checkOneOf(focus.kind, wfoAgentEntityKinds), id: checkUuid(focus.id) };
};

const toVisible = (value: unknown): WfoAgentVisible[] => {
  check(Array.isArray(value));
  const visible = value.map((item: unknown) => {
    const { kind, ids } = checkObject(item, ['kind', 'ids']);
    check(Array.isArray(ids) && ids.length <= WFO_PAGE_MAX_IDS_PER_KIND);
    return { kind: checkOneOf(kind, wfoAgentEntityKinds), ids: ids.map(checkUuid) };
  });
  check(new Set(visible.map(({ kind }) => kind)).size === visible.length);
  check(visible.reduce((total, { ids }) => total + ids.length, 0) <= WFO_PAGE_MAX_IDS_TOTAL);
  return visible;
};

const toForm = (value: unknown): WfoAgentForm => {
  const form = checkObject(value, ['workflow', 'subscriptionId']);
  check(typeof form.workflow === 'string' && WORKFLOW_NAME_PATTERN.test(form.workflow));
  const subscriptionId = optional(form.subscriptionId, checkUuid);
  return { workflow: form.workflow, ...(subscriptionId && { subscriptionId }) };
};

const toWireValue = (value: unknown): Record<string, unknown> => {
  const page = checkObject(value, [
    'page',
    'activeTab',
    'focus',
    'visible',
    'filtered',
    'pageIndex',
    'pageSize',
    'totalItems',
    'form',
  ]);
  const wire: Record<string, unknown> = {
    v: WFO_PAGE_CONTEXT_VERSION,
    page: checkOneOf(page.page, wfoAgentPageKinds),
    activeTab: optional(page.activeTab, (tab) => checkOneOf(tab, wfoAgentTabs)),
    focus: optional(page.focus, toFocus),
    visible: optional(page.visible, toVisible),
    filtered: optional(page.filtered, (filtered) => {
      check(typeof filtered === 'boolean');
      return filtered;
    }),
    pageIndex: optional(page.pageIndex, (index) => checkInteger(index, 0, MAX_PAGE_INDEX)),
    pageSize: optional(page.pageSize, (size) => checkInteger(size, 1, MAX_PAGE_SIZE)),
    totalItems: optional(page.totalItems, (total) => checkInteger(total, 0, MAX_TOTAL_ITEMS)),
    form: optional(page.form, toForm),
  };
  return Object.fromEntries(Object.entries(wire).filter(([, entry]) => entry !== undefined));
};

/**
 * The published page as the chat's `context`: one `wfo_page` entry, or none when there is no page or anything in it
 * is invalid (an unknown key, a non-UUID ID, too many IDs, a number out of range, ...). Never a partial page.
 */
export const toWfoPageContext = (page: WfoAgentPage | null | undefined): AgentContext[] => {
  if (!page) return [];
  try {
    return [{ description: WFO_PAGE_CONTEXT_DESCRIPTION, value: JSON.stringify(toWireValue(page)) }];
  } catch (error) {
    if (error instanceof InvalidPage) return [];
    throw error;
  }
};

export type WfoAgentListPageInput = {
  page: WfoAgentPageKind;
  activeTab?: WfoAgentTab;
  /**
   * The rows on screen in display order, grouped by kind and capped at 100 per kind and 200 in total.
   * With RTK Query, wait for `currentData` because `data` can still hold rows from the previous query.
   * Leave this undefined while waiting for the current results or when the query fails.
   */
  visible?: WfoAgentVisible[];
  filtered?: boolean;
  pageIndex?: number;
  /** 0 ("show all") is not sent. */
  pageSize?: number;
  /** Only sent when it is a number: a cursor-paged search can give `false`. */
  totalItems?: number | false;
};

/**
 * The first IDs within the caps (100 per kind, 200 in total), in display order, for a page that shows more rows
 * (a page size over 100). A kind whose IDs all fall past the total cap is left out. Nothing is validated here.
 */
const capVisible = (visible: WfoAgentVisible[]): WfoAgentVisible[] => {
  let remaining = WFO_PAGE_MAX_IDS_TOTAL;
  return visible.flatMap(({ kind, ids }) => {
    const shown = ids.slice(0, Math.min(WFO_PAGE_MAX_IDS_PER_KIND, remaining));
    remaining -= shown.length;
    return shown.length > 0 || ids.length === 0 ? [{ kind, ids: shown }] : [];
  });
};

/** A list page: only its kind and tab until the rows have loaded, then the rows' IDs and the paging. */
export const buildWfoAgentListPage = ({
  page,
  activeTab,
  visible,
  filtered,
  pageIndex,
  pageSize,
  totalItems,
}: WfoAgentListPageInput): WfoAgentPage => {
  if (!visible) return { page, activeTab };
  return {
    page,
    activeTab,
    visible: capVisible(visible),
    filtered: !!filtered,
    pageIndex,
    pageSize: pageSize ? pageSize : undefined,
    totalItems: typeof totalItems === 'number' ? totalItems : undefined,
  };
};

/** Whether a value is a UUID as the agent accepts it, e.g. to tell a schedule's UUID from an APScheduler job ID. */
export const isWfoAgentUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID_PATTERN.test(value);

/**
 * Whether a loaded entity is the one asked for (IDs compared case-insensitively). Pages compare the loaded entity's ID
 * with the ID they asked for and publish only the loaded one: a previous entity's result can still be on hand.
 */
export const isSameId = (loadedId: string | undefined, requestedId: string | undefined): boolean =>
  !!loadedId && !!requestedId && loadedId.toLowerCase() === requestedId.toLowerCase();
