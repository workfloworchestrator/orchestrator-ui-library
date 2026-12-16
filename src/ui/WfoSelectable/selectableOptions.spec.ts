import { filterSelectableOptions, groupSelectableOptions } from './selectableOptions';

const heading = (label: string) => ({ id: label, label, isGroupLabel: true });
const option = (label: string, searchableLabel?: string) => ({ id: label, label, searchableLabel });

describe('groupSelectableOptions', () => {
  it('starts a group at each group label', () => {
    const options = [heading('Core'), option('node'), option('core link'), heading('Other'), option('ip service')];

    expect(groupSelectableOptions(options)).toEqual([
      { heading: options[0], items: [options[1], options[2]] },
      { heading: options[3], items: [options[4]] },
    ]);
  });

  it('puts options before the first group label in a group without heading', () => {
    const options = [option('node'), heading('Other'), option('ip service')];

    expect(groupSelectableOptions(options)).toEqual([
      { items: [options[0]] },
      { heading: options[1], items: [options[2]] },
    ]);
  });

  it('leaves out a heading without options', () => {
    const options = [heading('Empty'), heading('Other'), option('ip service')];

    expect(groupSelectableOptions(options)).toEqual([{ heading: options[1], items: [options[2]] }]);
  });
});

describe('filterSelectableOptions', () => {
  const options = [heading('Core'), option('Node Cisco'), option('Fast link', 'Fast link core_link'), option('Port')];

  it('keeps every option for an empty search', () => {
    expect(filterSelectableOptions(options, '  ')).toBe(options);
  });

  it('matches the label in any case, without the spaces around the search', () => {
    expect(filterSelectableOptions(options, ' cisco ')).toEqual([options[0], options[1]]);
  });

  it('matches the searchable label instead of the label when there is one', () => {
    expect(filterSelectableOptions(options, 'core_link')).toEqual([options[0], options[2]]);
  });
});
