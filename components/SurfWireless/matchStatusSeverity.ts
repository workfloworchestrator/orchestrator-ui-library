import { WirelessMatchStatus } from '@/types';

import { WirelessStatusSeverity } from './wirelessStatusSeverity';

const SEVERITY_BY_MATCH_STATUS: Record<
    WirelessMatchStatus,
    WirelessStatusSeverity
> = {
    [WirelessMatchStatus.OK]: 'ok',
    // The same unit on both sides, only named differently: worth fixing, nothing is missing.
    [WirelessMatchStatus.NAME_MISMATCH]: 'warning',
    [WirelessMatchStatus.ARUBA_ONLY]: 'danger',
    [WirelessMatchStatus.JIRA_ONLY]: 'danger',
};

export const getMatchStatusSeverity = (
    matchStatus: WirelessMatchStatus | string,
): WirelessStatusSeverity =>
    // A match status the backend added after this build must not crash the page.
    SEVERITY_BY_MATCH_STATUS[matchStatus as WirelessMatchStatus] ?? 'unknown';
