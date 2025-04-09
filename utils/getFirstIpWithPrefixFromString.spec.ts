import { getFirstIpWithPrefixFromString } from './getFirstIpWithPrefixFromString';

describe('getFirstIpWithPrefixFromString', () => {
    it('returns the only IP address with prefix', () => {
        const result = getFirstIpWithPrefixFromString(
            'Test string with IP 1.2.3.4/24',
        );

        expect(result).toBe('1.2.3.4/24');
    });

    it('returns undefined when no IP address is found in the string', () => {
        const result = getFirstIpWithPrefixFromString('Test string without IP');

        expect(result).toBe(undefined);
    });

    it('returns the first IP address with prefix', () => {
        const result = getFirstIpWithPrefixFromString(
            'Test string with IP 1.2.3.4/24 and another IP 5.6.7.8/16',
        );

        expect(result).toBe('1.2.3.4/24');
    });

    it('returns undefined when the string is empty', () => {
        const result = getFirstIpWithPrefixFromString('');

        expect(result).toBe(undefined);
    });
});
