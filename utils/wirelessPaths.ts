import { PATH_WIRELESS } from '@/constants-surf';

// JIRA_APPLICATION_URL is the bare Jira host (https://servicedesk.surf.nl) so each environment
// links to its own Jira; the /jira context path is added here. It may end in a slash.
const jiraUrl = (jiraAppBaseUrl: string, path: string): string =>
    `${jiraAppBaseUrl.replace(/\/+$/, '')}/jira/${path}`;

export const getJiraTicketUrl = (
    jiraAppBaseUrl: string,
    ticketId: string,
): string => jiraUrl(jiraAppBaseUrl, `browse/${encodeURIComponent(ticketId)}`);

// Jira Insight asset page, e.g. .../jira/secure/insight/assets/SWCI-31569 for a wireless access point.
export const getJiraAssetUrl = (
    jiraAppBaseUrl: string,
    assetKey: string,
): string =>
    jiraUrl(
        jiraAppBaseUrl,
        `secure/insight/assets/${encodeURIComponent(assetKey)}`,
    );

// Pages nest the way the breadcrumb reads: /wireless/<customer>/<location>. The library builds the
// breadcrumb from the path alone, so every segment has to be readable and every prefix a real page.
// Segments are slugs: the library shows them un-decoded ("Campus%202a"), and a shortcode like
// "UVA/MNS" would otherwise add a path level.

export const toSlug = (value: string): string =>
    value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export const getWirelessCustomerPath = (shortcode: string): string =>
    `${PATH_WIRELESS}/${toSlug(shortcode)}`;

// A fixed segment next to the location slugs; Next.js routes it before the dynamic [locationSlug],
// so a location literally named "Unassigned" would be shadowed by it.
export const getWirelessUnassignedPath = (shortcode: string): string =>
    `${getWirelessCustomerPath(shortcode)}/unassigned`;

// The location segment is display-only; the page loads by the subscription id in the query string.
export const getWirelessLocationPath = (
    subscriptionId: string,
    customerShortcode: string,
    locationName?: string,
): string =>
    `${getWirelessCustomerPath(customerShortcode)}/${toSlug(locationName ?? '') || subscriptionId}?subscriptionId=${subscriptionId}`;
