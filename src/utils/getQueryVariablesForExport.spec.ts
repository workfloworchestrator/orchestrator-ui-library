import { MAXIMUM_ITEMS_FOR_BULK_FETCHING } from '../configuration/constants';
import { getQueryVariablesForExport } from './getQueryVariablesForExport';

describe('getQueryVariablesForExport', () => {
  it('returns queryVariables with first set to the bulk fetching maximum and after set to 0', () => {
    const queryVariables = {
      first: 10,
      after: 20,
      otherField: 'test',
    };

    const result = getQueryVariablesForExport(queryVariables);

    expect(result).toEqual({
      first: MAXIMUM_ITEMS_FOR_BULK_FETCHING,
      after: 0,
      otherField: 'test',
    });
  });
});
