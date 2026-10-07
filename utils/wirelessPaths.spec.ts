import {
    getJiraAssetUrl,
    getJiraTicketUrl,
    getWirelessCustomerPath,
    getWirelessLocationPath,
    getWirelessUnassignedPath,
    toSlug,
} from './wirelessPaths';

const SUBSCRIPTION_ID = '540a5ef5-2a96-4d5f-b389-fc8608e9e35d';

describe('toSlug', () => {
    it.each([
        ['WINDESHEIM', 'windesheim'],
        ['Campus 2a', 'campus-2a'],
        // A slash in a shortcode must not become an extra path level.
        ['UVA/MNS', 'uva-mns'],
        ['SIIT&T', 'siit-t'],
        ['Café Zuid', 'cafe-zuid'],
        ['  --Gebouw A/B--  ', 'gebouw-a-b'],
    ])('turns %p into %p', (value, slug) => {
        expect(toSlug(value)).toBe(slug);
    });
});

describe('getWirelessCustomerPath', () => {
    it('nests the customer directly under /wireless', () => {
        expect(getWirelessCustomerPath('WINDESHEIM')).toBe(
            '/wireless/windesheim',
        );
    });
});

describe('getWirelessUnassignedPath', () => {
    it('sits next to the locations of its customer', () => {
        expect(getWirelessUnassignedPath('UVA/MNS')).toBe(
            '/wireless/uva-mns/unassigned',
        );
    });
});

describe('getWirelessLocationPath', () => {
    it('nests the location under its customer and loads by id', () => {
        expect(
            getWirelessLocationPath(SUBSCRIPTION_ID, 'WINDESHEIM', 'Campus 2a'),
        ).toBe(
            `/wireless/windesheim/campus-2a?subscriptionId=${SUBSCRIPTION_ID}`,
        );
    });

    it('keeps two customers with the same location name apart', () => {
        expect(
            getWirelessLocationPath(SUBSCRIPTION_ID, 'HU', 'Campus 2a'),
        ).not.toBe(
            getWirelessLocationPath(SUBSCRIPTION_ID, 'HAN', 'Campus 2a'),
        );
    });

    it.each([undefined, '', ' / '])(
        'falls back to the id when the location name is %p',
        (locationName) => {
            expect(
                getWirelessLocationPath(
                    SUBSCRIPTION_ID,
                    'WINDESHEIM',
                    locationName,
                ),
            ).toBe(
                `/wireless/windesheim/${SUBSCRIPTION_ID}?subscriptionId=${SUBSCRIPTION_ID}`,
            );
        },
    );
});

describe('getJiraAssetUrl', () => {
    it.each([
        ['https://servicedesk.surf.nl', 'production'],
        ['https://servicedesk.surf.nl/', 'a trailing slash'],
    ])('links to the Insight asset page for %s (%s)', (base) => {
        expect(getJiraAssetUrl(base, 'SWCI-31569')).toBe(
            'https://servicedesk.surf.nl/jira/secure/insight/assets/SWCI-31569',
        );
    });

    it('follows the configured environment', () => {
        expect(
            getJiraAssetUrl('https://sd-jira-staging.surf.nl', 'SWCI-1'),
        ).toBe(
            'https://sd-jira-staging.surf.nl/jira/secure/insight/assets/SWCI-1',
        );
    });
});

describe('getJiraTicketUrl', () => {
    it('links to the ticket under /jira/browse', () => {
        expect(
            getJiraTicketUrl('https://servicedesk.surf.nl/', 'SNTT-62114'),
        ).toBe('https://servicedesk.surf.nl/jira/browse/SNTT-62114');
    });
});
