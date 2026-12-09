import { toObjectWithSerializedValues } from '@/utils/toObjectWithSerializedValues';

describe('toObjectWithSerializedValues()', () => {
  it('should serialize object fields', () => {
    const input = {
      testObject: { foo: 'bar' },
    };

    const result = toObjectWithSerializedValues(input);

    expect(result.testObject).toEqual(`{"foo":"bar"}`);
  });

  it('should not serialize date fields', () => {
    const testDate = new Date();
    const input = {
      date: testDate,
    };

    const result = toObjectWithSerializedValues(input);

    expect(result.date).toEqual(testDate);
  });

  it('should not serialize non-date and non-object fields', () => {
    const input = {
      string: 'string',
      number: 1,
      boolean: true,
    };

    const result = toObjectWithSerializedValues(input);

    expect(result).toEqual(input);
  });

  it.each<[string, unknown[]]>([
    ['undefined', [undefined]],
    ['null', [null]],
    ['an empty string', ['']],
  ])('keeps %s as an empty cell', (_description, [value]) => {
    expect(toObjectWithSerializedValues({ absent: value })).toEqual({ absent: null });
  });

  it('keeps 0 and false, which are real values a column can have', () => {
    expect(toObjectWithSerializedValues({ count: 0, insync: false })).toEqual({ count: 0, insync: false });
  });
});
