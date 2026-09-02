import { isGnmiWebsocketEnabled } from './gnmiWebsocket';

describe('isGnmiWebsocketEnabled', () => {
    it.each([
        { gnmiWebsocketUrl: '', expected: false },
        { gnmiWebsocketUrl: 'DISABLED', expected: false },
        { gnmiWebsocketUrl: 'wss://gnmi.example.test', expected: true },
    ])(
        'returns $expected for "$gnmiWebsocketUrl"',
        ({ gnmiWebsocketUrl, expected }) => {
            expect(isGnmiWebsocketEnabled(gnmiWebsocketUrl)).toBe(expected);
        },
    );
});
