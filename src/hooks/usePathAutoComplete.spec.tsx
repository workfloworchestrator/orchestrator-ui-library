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
    const rejectWith = (error: unknown) =>
      fetchPathsMock.mockImplementation(() => ({ unwrap: () => Promise.reject(error) }));

    // Fresh array on every render, like the callers that build their fields inline.
    const rerenderWithNewArrays = async (rerender: (props: { fields: string[] }) => void, fields: string[]) => {
      for (let i = 0; i < 10; i++) {
        await act(async () => {
          rerender({ fields: [...fields] });
        });
      }
    };

    it.each([400, 401, 403, 404])('does not retry a %i', async (status) => {
      rejectWith({ status, data: { detail: 'nope' } });
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp', 'saps'] },
      });

      await waitFor(() => expect(fetchPathsMock).toHaveBeenCalledTimes(2));
      await rerenderWithNewArrays(rerender, ['lldp', 'saps']);

      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
    });

    it('does not retry a 403 whose body could not be parsed', async () => {
      rejectWith({ status: 'PARSING_ERROR', originalStatus: 403, data: '', error: 'Unexpected end of JSON input' });
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp'] },
      });

      await waitFor(() => expect(fetchPathsMock).toHaveBeenCalledTimes(1));
      await rerenderWithNewArrays(rerender, ['lldp']);

      expect(fetchPathsMock).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['a 500', { status: 500, data: {} }],
      ['a 408', { status: 408, data: {} }],
      ['a 429', { status: 429, data: {} }],
      ['a network error', { status: 'FETCH_ERROR', error: 'Failed to fetch' }],
    ])('retries %s at most 3 times per field', async (_name, error) => {
      rejectWith(error);
      const { rerender } = renderHook(({ fields }) => useFieldsPathInfo(fields, EntityKind.SUBSCRIPTION), {
        initialProps: { fields: ['lldp', 'saps'] },
      });

      await rerenderWithNewArrays(rerender, ['lldp', 'saps']);

      expect(fetchPathsMock).toHaveBeenCalledTimes(6);
      expect(fetchPathsMock.mock.calls.filter(([args]) => args.q === 'lldp')).toHaveLength(3);
      expect(fetchPathsMock.mock.calls.filter(([args]) => args.q === 'saps')).toHaveLength(3);
    });

    it('resolves the field when a retry succeeds', async () => {
      fetchPathsMock
        .mockImplementationOnce(() => ({ unwrap: () => Promise.reject({ status: 500, data: {} }) }))
        .mockImplementation(() => ({
          unwrap: () =>
            Promise.resolve({ leaves: [{ name: 'lldp', ui_types: ['boolean'], paths: [] }], components: [] }),
        }));
      const { result } = renderHook(() => useFieldsPathInfo(['lldp'], EntityKind.SUBSCRIPTION));

      await waitFor(() => expect(result.current.get('lldp')).toBeTruthy());
      expect(fetchPathsMock).toHaveBeenCalledTimes(2);
    });

    it('starts over when the entity type changes', async () => {
      rejectWith({ status: 403, data: {} });
      const { rerender } = renderHook(({ entityType }) => useFieldsPathInfo(['lldp'], entityType), {
        initialProps: { entityType: EntityKind.SUBSCRIPTION },
      });
      await waitFor(() => expect(fetchPathsMock).toHaveBeenCalledTimes(1));

      rerender({ entityType: EntityKind.WORKFLOW });

      await waitFor(() => expect(fetchPathsMock).toHaveBeenCalledTimes(2));
      expect(fetchPathsMock).toHaveBeenLastCalledWith({ q: 'lldp', entity_type: EntityKind.WORKFLOW }, true);
    });

    it('gives a field its full set of attempts again after the entity type changed', async () => {
      rejectWith({ status: 500, data: {} });
      const { rerender } = renderHook(({ fields, entityType }) => useFieldsPathInfo(fields, entityType), {
        initialProps: { fields: ['lldp'], entityType: EntityKind.SUBSCRIPTION },
      });
      for (let i = 0; i < 10; i++) {
        await act(async () => {
          rerender({ fields: ['lldp'], entityType: EntityKind.SUBSCRIPTION });
        });
      }
      expect(fetchPathsMock).toHaveBeenCalledTimes(3);

      for (let i = 0; i < 10; i++) {
        await act(async () => {
          rerender({ fields: ['lldp'], entityType: EntityKind.WORKFLOW });
        });
      }

      expect(fetchPathsMock).toHaveBeenCalledTimes(6);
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
