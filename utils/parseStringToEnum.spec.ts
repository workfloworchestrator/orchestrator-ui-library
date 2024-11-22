import { parseStringToEnum } from './parseStringToEnum';

enum MyEnum {
    testA = 'testA',
    testB = 'testB',
}

describe('parseStringToEnum', () => {
    it('parses a string to an enum', () => {
        const result = parseStringToEnum<MyEnum>('testA', MyEnum);
        expect(result).toEqual(MyEnum.testA);
    });
    it('returns null if the string is not in the enum', () => {
        const result = parseStringToEnum<MyEnum>('testNotInEnum', MyEnum);
        expect(result).toBeNull();
    });
});
