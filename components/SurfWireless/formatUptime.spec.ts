import { formatUptime } from './formatUptime';

describe('formatUptime', () => {
    it.each([
        [90_000_000, '1d 01h'],
        [3_600_000, '0d 01h'],
        [0, '0d 00h'],
        [86_400_000, '1d 00h'],
        [1_036_800_000, '12d 00h'],
    ])('formats %i ms as %s', (millis, expected) => {
        expect(formatUptime(millis)).toBe(expected);
    });

    it('is blank when the controller reported no uptime', () => {
        // An offline AP has no uptime; rendering "0d 00h" would claim it just restarted.
        expect(formatUptime(null)).toBe('');
    });
});
