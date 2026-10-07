import { WirelessMatchStatus } from '@/types';

import { getMatchStatusSeverity } from './matchStatusSeverity';

describe('getMatchStatusSeverity', () => {
    it.each([
        [WirelessMatchStatus.OK, 'ok'],
        [WirelessMatchStatus.NAME_MISMATCH, 'warning'],
        [WirelessMatchStatus.ARUBA_ONLY, 'danger'],
        [WirelessMatchStatus.JIRA_ONLY, 'danger'],
        ['SOMETHING NEW', 'unknown'],
    ])('maps %p to %p', (matchStatus, severity) => {
        expect(getMatchStatusSeverity(matchStatus)).toBe(severity);
    });
});
