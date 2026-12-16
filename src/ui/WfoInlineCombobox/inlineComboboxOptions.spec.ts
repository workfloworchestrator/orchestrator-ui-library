import { filterInlineComboboxOptions, groupInlineComboboxOptions } from './inlineComboboxOptions';

const heading = (label: string) => ({ id: label, label, isGroupLabel: true });
const option = (label: string, searchableLabel?: string) => ({ id: label, label, searchableLabel });

describe('groupInlineComboboxOptions', () => {
  it('starts a group at each group label', () => {
    const options = [heading('Core'), option('node'), option('core link'), heading('Other'), option('ip service')];

    expect(groupInlineComboboxOptions(options)).toEqual([
      { heading: options[0], items: [options[1], options[2]] },
      { heading: options[3], items: [options[4]] },
    ]);
  });

  it('puts options before the first group label in a group without heading', () => {
    const options = [option('node'), heading('Other'), option('ip service')];

    expect(groupInlineComboboxOptions(options)).toEqual([
      { items: [options[0]] },
      { heading: options[1], items: [options[2]] },
    ]);
  });

  it('leaves out a heading without options', () => {
    const options = [heading('Empty'), heading('Other'), option('ip service')];

    expect(groupInlineComboboxOptions(options)).toEqual([{ heading: options[1], items: [options[2]] }]);
  });
});

describe('filterInlineComboboxOptions', () => {
  const options = [heading('Core'), option('Node Cisco'), option('Fast link', 'Fast link core_link'), option('Port')];

  it('keeps every option for an empty search', () => {
    expect(filterInlineComboboxOptions(options, '  ')).toBe(options);
  });

  it('matches the label in any case, without the spaces around the search', () => {
    expect(filterInlineComboboxOptions(options, ' cisco ')).toEqual([options[0], options[1]]);
  });

  it('matches the searchable label instead of the label when there is one', () => {
    expect(filterInlineComboboxOptions(options, 'core_link')).toEqual([options[0], options[2]]);
  });
});
