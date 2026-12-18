import { act, renderHook, waitFor } from '@testing-library/react';

import { useSearchPathsQuery } from '@/rtk/endpoints';
import { EntityKind, PathAutocompleteResponse } from '@/types';

import { useFieldsPathInfo, usePathAutocomplete } from './usePathAutoComplete';

const fetchPathsMock = jest.fn();

jest.mock('@/rtk/endpoints', () => {
  // Stable like RTK Query's cached data: the hooks depend on it in effects.
  const definitionsResult = {
    data: {
      boolean: {
        operators: ['eq', 'neq'],
        value_schema: { eq: { kind: 'boolean' }, neq: { kind: 'boolean' } },
      },
    },
    isError: false,
  };
  return {
    useSearchPathsQuery: jest.fn(),
    useLazySearchPathsQuery: () => [fetchPathsMock],
    useSearchDefinitionsQuery: () => definitionsResult,
  };
});

describe('useFieldsPathInfo', () => {
  beforeEach(() => {
    fetchPathsMock.mockImplementation(({ q }: { q: string }) => ({
      unwrap: () =>
        Promise.resolve(
          q === 'lldp' ?
            { leaves: [{ name: 'lldp', ui_types: ['boolean'], paths: [] }], components: [] }
          : { leaves: [], components: [] },
        ),
    }));
  });

  it('resolves the path info of an exactly matching leaf', async () => {
    const { result } = renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));

    await waitFor(() => expect(result.current.get('lldp')).toBeTruthy());
    expect(result.current.get('lldp')).toMatchObject({
      path: 'lldp',
      ui_types: ['boolean'],
      operators: ['eq', 'neq'],
    });
  });

  it('stores null for a field the backend does not know', async () => {
    const { result } = renderHook(() => useFieldsPathInfo(['nonexistent'], EntityKind.SUBSCRIPTION));

    await waitFor(() => expect(result.current.has('nonexistent')).toBe(true));
    expect(result.current.get('nonexistent')).toBeNull();
  });

  it('looks up each field at most once across rerenders', async () => {
    const { result, rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
      initialProps: { fields: ['lldp'] },
    });

    await waitFor(() => expect(result.current.has('lldp')).toBe(true));
    rerender({ fields: ['lldp'] });
    rerender({ fields: ['lldp'] });

    expect(fetchPathsMock).toHaveBeenCalledTimes(1);
  });

  it('does not look a field up again when rerendered with a new array of the same fields', async () => {
    const { result, rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
      initialProps: { fields: ['lldp', 'nonexistent'] },
    });

    await waitFor(() => expect(result.current.has('nonexistent')).toBe(true));
    rerender({ fields: ['lldp', 'nonexistent'] });
    rerender({ fields: ['lldp', 'nonexistent'] });

    expect(fetchPathsMock).toHaveBeenCalledTimes(2);
  });

  describe('when the lookup fails', () => {
    const LLDP_RESPONSE = { leaves: [{ name: 'lldp', ui_types: ['boolean'], paths: [] }], components: [] };
    const REJECTION_500 = { status: 500, data: {} };

    const rejectWith = (error: unknown) =>
      fetchPathsMock.mockImplementation(() => ({ unwrap: () => Promise.reject(error) }));

    // Advances in small steps, each inside its own act, so a retry that became due is rendered
    // (and its effect run) before the next one.
    const settle = async (ms: number) => {
      let remaining = ms;
      do {
        const step = Math.min(remaining, 250);
        await act(async () => {
          await jest.advanceTimersByTimeAsync(step);
        });
        remaining -= step;
      } while (remaining > 0);
    };

    // Lets all retries and backoff delays run out, rerendering with a new array of the same
    // fields in between, like the callers that build their fields inline.
    const runOutRetries = async (rerender: (props: { fields: string[] }) => void, fields: string[]) => {
      for (let i = 0; i < 5; i++) {
        rerender({ fields: [...fields] });
        await settle(1000);
      }
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it.each([400, 401, 403, 404])('does not retry a %i', async (status) => {
      rejectWith({ status, data: { detail: 'nope' } });
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp', 'saps'] },
      });

      await runOutRetries(rerender, ['lldp', 'saps']);
      await settle(60_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
    });

    it('does not retry a 403 whose body could not be parsed', async () => {
      rejectWith({ status: 'PARSING_ERROR', originalStatus: 403, data: '', error: 'Unexpected end of JSON input' });
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp'] },
      });

      await runOutRetries(rerender, ['lldp']);
      await settle(60_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['a 500', { status: 500, data: {} }],
      ['a 408', { status: 408, data: {} }],
      ['a 429', { status: 429, data: {} }],
      ['a network error', { status: 'FETCH_ERROR', error: 'Failed to fetch' }],
    ])('retries %s at most 3 times per field and then stops', async (_name, error) => {
      rejectWith(error);
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp', 'saps'] },
      });

      await runOutRetries(rerender, ['lldp', 'saps']);
      await settle(60_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(6);
      expect(fetchPathsMock.mock.calls.filter(([args]) => args.q === 'lldp')).toHaveLength(3);
      expect(fetchPathsMock.mock.calls.filter(([args]) => args.q === 'saps')).toHaveLength(3);
    });

    it('waits with an exponential backoff before each retry', async () => {
      rejectWith(REJECTION_500);
      renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));

      await settle(0);
      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
      await settle(499);
      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
      await settle(1);
      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
      await settle(999);
      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
      await settle(1);
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);
    });

    it('resolves the field when a retry succeeds and then stops looking it up', async () => {
      fetchPathsMock
        .mockImplementationOnce(() => ({ unwrap: () => Promise.reject(REJECTION_500) }))
        .mockImplementationOnce(() => ({ unwrap: () => Promise.reject(REJECTION_500) }))
        .mockImplementation(() => ({ unwrap: () => Promise.resolve(LLDP_RESPONSE) }));
      const { result } = renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));

      await settle(5000);
      expect(result.current.get('lldp')).toMatchObject({ path: 'lldp' });
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);

      await settle(60_000);
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);
    });

    it('does not retry after unmounting', async () => {
      rejectWith(REJECTION_500);
      const { unmount } = renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));
      await settle(0);

      unmount();
      await settle(60_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
    });

    it('starts over when the entity type changes', async () => {
      rejectWith({ status: 403, data: {} });
      const { rerender } = renderHook(({ entityType }) => useFieldsPathInfo(['lldp'], entityType), {
        initialProps: { entityType: EntityKind.SUBSCRIPTION },
      });
      await settle(0);
      expect(fetchPathsMock).toHaveBeenCalledTimes(1);

      rerender({ entityType: EntityKind.WORKFLOW });
      await settle(0);

      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
      expect(fetchPathsMock).toHaveBeenLastCalledWith({ q: 'lldp', entity_type: EntityKind.WORKFLOW }, true);
    });

    it('gives a field its full set of attempts again after the entity type changed', async () => {
      rejectWith(REJECTION_500);
      const { rerender } = renderHook(({ entityType }) => useFieldsPathInfo(['lldp'], entityType), {
        initialProps: { entityType: EntityKind.SUBSCRIPTION },
      });
      await settle(10_000);
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);

      rerender({ entityType: EntityKind.WORKFLOW });
      await settle(10_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(6);
    });

    describe('with a request still in flight when the entity type changes', () => {
      type Deferred = {
        promise: Promise<unknown>;
        resolve: (value: unknown) => void;
        reject: (error: unknown) => void;
      };
      const createDeferred = (): Deferred => {
        const deferred = {} as Deferred;
        deferred.promise = new Promise((resolve, reject) => {
          deferred.resolve = resolve;
          deferred.reject = reject;
        });
        return deferred;
      };

      const renderWithPendingRequests = async () => {
        const deferredByEntityType = new Map<string, Deferred>([
          [EntityKind.SUBSCRIPTION, createDeferred()],
          [EntityKind.WORKFLOW, createDeferred()],
        ]);
        fetchPathsMock.mockImplementation(({ entity_type }: { entity_type: string }) => ({
          unwrap: () => deferredByEntityType.get(entity_type)?.promise,
        }));
        const hook = renderHook(({ entityType }) => useFieldsPathInfo(['lldp'], entityType), {
          initialProps: { entityType: EntityKind.SUBSCRIPTION },
        });
        await settle(0);
        hook.rerender({ entityType: EntityKind.WORKFLOW });
        await settle(0);
        expect(fetchPathsMock).toHaveBeenCalledTimes(2);
        return { ...hook, deferredByEntityType };
      };

      it('ignores a stale failure instead of retrying or counting it for the new entity type', async () => {
        const { deferredByEntityType, result } = await renderWithPendingRequests();

        await act(async () => {
          deferredByEntityType.get(EntityKind.SUBSCRIPTION)?.reject(REJECTION_500);
        });
        await settle(60_000);
        expect(fetchPathsMock).toHaveBeenCalledTimes(2);

        // The new entity type still has its full set of attempts.
        await act(async () => {
          deferredByEntityType.get(EntityKind.WORKFLOW)?.reject(REJECTION_500);
        });
        await settle(60_000);
        expect(fetchPathsMock).toHaveBeenCalledTimes(4);
        expect(result.current.size).toBe(0);
      });

      it('ignores a stale success instead of writing it into the new entity type', async () => {
        const { deferredByEntityType, result } = await renderWithPendingRequests();

        await act(async () => {
          deferredByEntityType.get(EntityKind.SUBSCRIPTION)?.resolve(LLDP_RESPONSE);
        });
        expect(result.current.has('lldp')).toBe(false);

        await act(async () => {
          deferredByEntityType.get(EntityKind.WORKFLOW)?.resolve({ leaves: [], components: [] });
        });
        expect(result.current.get('lldp')).toBeNull();
      });
    });

    it('looks a field up once when it is listed more than once', async () => {
      rejectWith(REJECTION_500);
      renderHook(() => useFieldsPathInfo(['lldp', 'lldp'], EntityKind.SUBSCRIPTION));

      await settle(60_000);

      // One call per attempt, 3 attempts, not 2 per pass.
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);
    });

    it('does not retry, and logs, an error thrown while mapping the response', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
      fetchPathsMock.mockImplementation(() => ({
        unwrap: () => Promise.resolve({ leaves: [{ name: 'lldp' }], components: [] }),
      }));
      const { result } = renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));

      await settle(60_000);

      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
      expect(result.current.has('lldp')).toBe(false);
      expect(consoleError).toHaveBeenCalled();
    });
  });
});

describe('usePathAutocomplete', () => {
  const SAPS_RESPONSE = {
    leaves: [],
    components: [{ name: 'saps', ui_types: ['component'], paths: ['saps.port', 'saps.vlan'] }],
  };
  const EMPTY_RESPONSE: PathAutocompleteResponse = { leaves: [], components: [] };

  // Only the fields the hook reads; the full RTK Query result type is far larger.
  const mockSearchPaths = (
    getData: (args: { q: string }, options?: { skip?: boolean }) => PathAutocompleteResponse | undefined,
  ) =>
    jest.mocked(useSearchPathsQuery).mockImplementation(((args: { q: string }, options?: { skip?: boolean }) => ({
      data: getData(args, options),
      isFetching: false,
      isError: false,
    })) as unknown as typeof useSearchPathsQuery);

  beforeEach(() => {
    jest.useFakeTimers();
    mockSearchPaths((args, options) => {
      if (options?.skip) return undefined;
      return args.q === 'sa' ? SAPS_RESPONSE : EMPTY_RESPONSE;
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('skips the paths request and offers no paths while the prefix is empty', () => {
    const { result } = renderHook(() => usePathAutocomplete('', EntityKind.SUBSCRIPTION));

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(useSearchPathsQuery).toHaveBeenCalled();
    jest.mocked(useSearchPathsQuery).mock.calls.forEach(([, options]) => expect(options?.skip).toBe(true));
    expect(result.current.paths).toEqual([]);
  });

  it('reports loading from the keystroke until the debounced request has settled', async () => {
    const { result, rerender } = renderHook(({ prefix }) => usePathAutocomplete(prefix, EntityKind.SUBSCRIPTION), {
      initialProps: { prefix: '' },
    });
    expect(result.current.loading).toBe(false);

    rerender({ prefix: 'sa' });
    expect(result.current.loading).toBe(true);
    expect(result.current.paths).toEqual([]);

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.paths).toHaveLength(1);
  });

  it('maps the components returned for a typed prefix, e.g. saps for "sa"', async () => {
    const { result } = renderHook(() => usePathAutocomplete('sa', EntityKind.SUBSCRIPTION));

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => expect(result.current.paths).toHaveLength(1));
    expect(useSearchPathsQuery).toHaveBeenLastCalledWith(
      { q: 'sa', entity_type: EntityKind.SUBSCRIPTION },
      { skip: false },
    );
    expect(result.current.paths[0]).toMatchObject({
      path: 'saps',
      type: 'component',
      group: 'component',
      availablePaths: ['saps.port', 'saps.vlan'],
    });
  });
});
