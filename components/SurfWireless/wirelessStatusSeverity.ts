import { WirelessStatus } from '@/types';

/**
 * How bad a location's comparison status is, independent of the theme.
 *
 * Kept apart from the badge so the mapping can be unit-tested and so the two systems disagreeing
 * (danger) stays visibly distinct from us not having looked (unknown) -- an Aerohive location with
 * no controller integration is not a problem, it is an absence of data.
 */
export type WirelessStatusSeverity = 'ok' | 'warning' | 'danger' | 'unknown';

const SEVERITY_BY_STATUS: Record<WirelessStatus, WirelessStatusSeverity> = {
    [WirelessStatus.OK]: 'ok',
    // Nothing is missing from either inventory, a unit is just unreachable right now.
    [WirelessStatus.OFFLINE_APS]: 'warning',
    [WirelessStatus.NO_ARUBA_SITE]: 'warning',
    [WirelessStatus.MISMATCH]: 'danger',
    [WirelessStatus.DIFFERENCES]: 'danger',
    [WirelessStatus.ERROR]: 'danger',
    [WirelessStatus.NO_ARUBA]: 'unknown',
    [WirelessStatus.NO_ARUBA_TENANT]: 'unknown',
};

export const getWirelessStatusSeverity = (
    status: WirelessStatus | string,
): WirelessStatusSeverity =>
    // A status the backend added after this build must not crash the page.
    SEVERITY_BY_STATUS[status as WirelessStatus] ?? 'unknown';
