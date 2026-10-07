import {
    SURFWIRELESS_SCOPE,
    hasSurfWirelessScope,
} from './hasSurfWirelessScope';

describe('hasSurfWirelessScope', () => {
    it.each([
        [`openid ${SURFWIRELESS_SCOPE}`, true],
        [['openid', SURFWIRELESS_SCOPE], true],
        [`openid,${SURFWIRELESS_SCOPE}`, true],
        // A longer scope that merely starts the same way is a different scope.
        [`${SURFWIRELESS_SCOPE}:admin`, false],
        ['openid profile', false],
        [undefined, false],
    ])('%p -> %p', (scope, expected) => {
        expect(hasSurfWirelessScope(scope)).toBe(expected);
    });
});
