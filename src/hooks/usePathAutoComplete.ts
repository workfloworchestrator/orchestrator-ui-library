import { useEffect, useMemo, useRef, useState } from 'react';

import { useLazySearchPathsQuery, useSearchDefinitionsQuery, useSearchPathsQuery } from '@/rtk/endpoints';
import { EntityKind, PathAutocompleteResponse, PathInfo, value_schema } from '@/types';

import { useDebounce } from './useDebounce';

const FALLBACK_DEFINITIONS: Record<
  string,
  {
    operators: string[];
    value_schema: Record<string, value_schema>;
  }
> = {
  string: {
    operators: ['eq', 'neq'],
    value_schema: {
      eq: { kind: 'string' },
      neq: { kind: 'string' },
    },
  },
  number: {
    operators: ['eq', 'neq', 'lt', 'lte', 'gt', 'gte'],
    value_schema: {
      eq: { kind: 'number' },
      neq: { kind: 'number' },
      lt: { kind: 'number' },
      lte: { kind: 'number' },
      gt: { kind: 'number' },
      gte: { kind: 'number' },
    },
  },
  boolean: {
    operators: ['eq', 'neq'],
    value_schema: {
      eq: { kind: 'boolean' },
      neq: { kind: 'boolean' },
    },
  },
  datetime: {
    operators: ['eq', 'neq', 'lt', 'lte', 'gt', 'gte'],
    value_schema: {
      eq: { kind: 'datetime' },
      neq: { kind: 'datetime' },
      lt: { kind: 'datetime' },
      lte: { kind: 'datetime' },
      gt: { kind: 'datetime' },
      gte: { kind: 'datetime' },
    },
  },
};

type SearchDefinitions = typeof FALLBACK_DEFINITIONS;

const mapPathAutocompleteResponseToPathInfos = (
  pathData: PathAutocompleteResponse,
  definitions: SearchDefinitions,
): PathInfo[] => {
  const enrichedPaths: PathInfo[] = [];

  // Process leaves first
  (pathData.leaves || []).forEach((leaf) => {
    const primaryType = leaf.ui_types[0] || 'string';
    const typeDefinition = definitions[primaryType];

    enrichedPaths.push({
      path: leaf.name,
      type: primaryType as 'string' | 'number' | 'datetime' | 'boolean',
      operators: typeDefinition?.operators || [],
      value_schema: typeDefinition?.value_schema || {},
      group: 'leaf',
      displayLabel: leaf.name,
      ui_types: leaf.ui_types,
      availablePaths: leaf.paths || [],
      pathCount: leaf.paths ? leaf.paths?.length : 0,
    });
  });

  (pathData.components || []).forEach((component) => {
    const primaryType = component.ui_types[0] || 'string';
    const typeDefinition = definitions[primaryType];

    enrichedPaths.push({
      path: component.name,
      type: 'component',
      operators: typeDefinition?.operators || [],
      value_schema: typeDefinition?.value_schema || {},
      group: 'component',
      displayLabel: component.name,
      ui_types: component.ui_types,
      availablePaths: component.paths || [],
      pathCount: component.paths ? component.paths?.length : 0,
    });
  });

  return enrichedPaths;
};

export const usePathAutocomplete = (prefix: string, entityType: EntityKind) => {
  const debouncedPrefix = useDebounce(prefix, 300);
  const { data: definitions = FALLBACK_DEFINITIONS, isError: defError } = useSearchDefinitionsQuery();

  const {
    data: pathData,
    isFetching,
    isError,
  } = useSearchPathsQuery({ q: debouncedPrefix, entity_type: entityType }, { skip: debouncedPrefix.length < 1 });

  const paths = useMemo(
    () =>
      debouncedPrefix.length < 1 || !pathData ? [] : mapPathAutocompleteResponseToPathInfos(pathData, definitions),
    [pathData, definitions, debouncedPrefix.length],
  );

  const isDebouncing = prefix.length >= 1 && prefix !== debouncedPrefix;
  const loading = isDebouncing || isFetching;

  const errorMessage =
    isError ? 'Failed to load paths'
    : defError ? 'Failed to load definitions'
    : null;

  return { paths, loading, error: errorMessage };
};

const MAX_PATH_LOOKUP_ATTEMPTS = 3;
const PATH_LOOKUP_RETRY_BASE_DELAY_MS = 500;

// Field paths never contain a newline, so it is a safe separator for a stable key of the fields.
const FIELDS_KEY_SEPARATOR = '\n';

// A 4xx response means the request itself is refused (e.g. 403, 404) and will fail the same way
// again. Only a timeout (408), rate limiting (429), a server error or a network error can succeed
// on a retry. A response whose body could not be parsed carries the HTTP status in originalStatus.
const isRetryablePathLookupError = (error: unknown) => {
  const { status, originalStatus } = (error ?? {}) as { status?: unknown; originalStatus?: unknown };
  const httpStatus = typeof status === 'number' ? status : originalStatus;
  if (typeof httpStatus !== 'number') {
    return true;
  }
  return httpStatus < 400 || httpStatus >= 500 || httpStatus === 408 || httpStatus === 429;
};

/**
 * Resolves PathInfo for exact field paths that were never picked through the field
 * selector, e.g. the fields of a query restored from the URL. Returns a map that gains
 * an entry per field once its lookup settles: the matching PathInfo, or null when the
 * backend does not know the path. Each field is looked up once. A failed lookup is only
 * retried when the error can be transient, after an exponential backoff, and at most
 * MAX_PATH_LOOKUP_ATTEMPTS times in total.
 */
export const useFieldsPathInfo = (fields: string[], entityType: EntityKind) => {
  const [fieldsPathInfo, setFieldsPathInfo] = useState<Map<string, PathInfo | null>>(new Map());
  const requestedFieldsRef = useRef<Set<string>>(new Set());
  const failedAttemptsRef = useRef<Map<string, number>>(new Map());
  // Identifies the current entity type, so a lookup started for a previous one can be ignored.
  const generationRef = useRef(0);
  const retryTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  // Bumped when a retry is due, to run the lookup effect again.
  const [retryCount, setRetryCount] = useState(0);
  const [fetchPaths] = useLazySearchPathsQuery();
  const { data: definitions, isError: definitionsFailed } = useSearchDefinitionsQuery();

  // Wait for the definitions request to settle so resolved fields get the backend's
  // operator lists instead of the fallback ones.
  const settledDefinitions = definitions ?? (definitionsFailed ? FALLBACK_DEFINITIONS : undefined);

  // Callers may pass a new array on every render, so depend on the content of the fields.
  const fieldsKey = fields.join(FIELDS_KEY_SEPARATOR);

  useEffect(() => {
    // Changing entity type invalidates previous lookups.
    requestedFieldsRef.current = new Set();
    failedAttemptsRef.current = new Map();
    setFieldsPathInfo(new Map());
    const retryTimers = retryTimersRef.current;
    return () => {
      // Also runs on unmount: drop pending retries and ignore lookups that are still in flight.
      generationRef.current += 1;
      retryTimers.forEach(clearTimeout);
      retryTimers.clear();
    };
  }, [entityType]);

  useEffect(() => {
    if (!settledDefinitions) {
      return;
    }
    const generation = generationRef.current;
    const newFields = new Set(fieldsKey.split(FIELDS_KEY_SEPARATOR));
    newFields.forEach((field) => {
      if (!field || requestedFieldsRef.current.has(field)) {
        return;
      }
      requestedFieldsRef.current.add(field);
      fetchPaths({ q: field, entity_type: entityType }, true)
        .unwrap()
        .then(
          (pathData) => {
            if (generation !== generationRef.current) {
              return;
            }
            const pathInfos = mapPathAutocompleteResponseToPathInfos(pathData, settledDefinitions);
            const match =
              pathInfos.find((pathInfo) => pathInfo.path === field)
              ?? pathInfos.find((pathInfo) => pathInfo.availablePaths?.includes(field));
            setFieldsPathInfo((previous) => new Map(previous).set(field, match ?? null));
          },
          (error) => {
            const attempts = (failedAttemptsRef.current.get(field) ?? 0) + 1;
            if (
              generation !== generationRef.current
              || attempts >= MAX_PATH_LOOKUP_ATTEMPTS
              || !isRetryablePathLookupError(error)
            ) {
              return;
            }
            failedAttemptsRef.current.set(field, attempts);
            // The field stays in requestedFieldsRef until the retry is due, so rerenders don't refetch it.
            const timer = setTimeout(
              () => {
                retryTimersRef.current.delete(timer);
                requestedFieldsRef.current.delete(field);
                setRetryCount((count) => count + 1);
              },
              PATH_LOOKUP_RETRY_BASE_DELAY_MS * 2 ** (attempts - 1),
            );
            retryTimersRef.current.add(timer);
          },
        )
        // An error thrown while mapping the response is a bug, not a transient failure: don't retry it.
        .catch((error) => console.error('Failed to process the path lookup of', field, error));
    });
  }, [fieldsKey, entityType, fetchPaths, settledDefinitions, retryCount]);

  return fieldsPathInfo;
};
