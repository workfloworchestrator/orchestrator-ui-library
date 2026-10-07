// The backend's SURFWIRELESS_SCOPE (surf/graphql/permissions.py) enforces access and must match this;
// it still checks internal:surfwireless:invite until the backend follows.
export const SURFWIRELESS_SCOPE =
    'internal:orchestrator-client:pages:wireless:r';

/**
 * Whether a userinfo profile carries the SURFwireless scope.
 *
 * The OIDC proxy delivers `scope` as a space separated string or, for some clients, as a list
 * (see SurfAuthWithPolicy), so both are accepted.
 */
export const hasSurfWirelessScope = (scope: unknown): boolean => {
    const scopes = Array.isArray(scope)
        ? scope
        : typeof scope === 'string'
          ? scope.split(/[ ,]/)
          : [];
    return scopes.includes(SURFWIRELESS_SCOPE);
};
