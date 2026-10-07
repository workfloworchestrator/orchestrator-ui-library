const MILLIS_PER_HOUR = 3_600_000;
const HOURS_PER_DAY = 24;

/**
 * Aruba's uptime as `12d 03h`; blank when the controller did not report one.
 *
 * Mirrors the backend's format_uptime() so the page and the xlsx report read the same. A missing
 * uptime is blank rather than `0d 00h`: an offline AP has no uptime, it does not have zero uptime.
 */
export const formatUptime = (uptimeMillis: number | null): string => {
    if (uptimeMillis === null || uptimeMillis === undefined) {
        return '';
    }
    const totalHours = Math.floor(uptimeMillis / MILLIS_PER_HOUR);
    const days = Math.floor(totalHours / HOURS_PER_DAY);
    const hours = totalHours % HOURS_PER_DAY;
    return `${days}d ${String(hours).padStart(2, '0')}h`;
};
