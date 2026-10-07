import { WirelessStatus } from '@/types';

import { getWirelessStatusSeverity } from './wirelessStatusSeverity';

describe('getWirelessStatusSeverity', () => {
    it.each([
        [WirelessStatus.OK, 'ok'],
        [WirelessStatus.OFFLINE_APS, 'warning'],
        [WirelessStatus.NO_ARUBA_SITE, 'warning'],
        [WirelessStatus.MISMATCH, 'danger'],
        [WirelessStatus.DIFFERENCES, 'danger'],
        [WirelessStatus.ERROR, 'danger'],
        [WirelessStatus.NO_ARUBA, 'unknown'],
        [WirelessStatus.NO_ARUBA_TENANT, 'unknown'],
    ])('maps %s to %s', (status, expected) => {
        expect(getWirelessStatusSeverity(status)).toBe(expected);
    });

    it('treats a status this build does not know about as unknown', () => {
        // The backend can add a status without the frontend being redeployed.
        expect(getWirelessStatusSeverity('SOMETHING NEW')).toBe('unknown');
    });
});
