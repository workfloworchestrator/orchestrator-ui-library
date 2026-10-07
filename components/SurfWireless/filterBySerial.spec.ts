import { filterBySerial } from './filterBySerial';

const aps = [
    { serial: 'CNP4KYJ32K' },
    { serial: ' cnp4kyj3fk ' },
    { serial: 'CNR8KYJ1T2' },
];

describe('filterBySerial', () => {
    it('matches part of a serial, ignoring case and whitespace', () => {
        expect(filterBySerial(aps, ' kyj3 ')).toEqual([
            { serial: 'CNP4KYJ32K' },
            { serial: ' cnp4kyj3fk ' },
        ]);
    });

    it.each(['', '   '])(
        'returns everything for an empty query %p',
        (query) => {
            expect(filterBySerial(aps, query)).toEqual(aps);
        },
    );

    it('returns nothing when no serial matches', () => {
        expect(filterBySerial(aps, 'XYZ')).toEqual([]);
    });
});
