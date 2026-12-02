import NextAuth, { AuthOptions } from 'next-auth';
import { JWT } from 'next-auth/jwt';
import { OAuthConfig } from 'next-auth/providers/oauth';

import {
    WfoSession,
    WfoUserProfile,
    getEnvironmentVariables,
} from '@orchestrator-ui/orchestrator-ui-components';

type WfoJwt = JWT & {
    idToken?: string;
    accessToken?: string;
    accessTokenExpiresAt?: number;
};

// SURF does not use refresh tokens. An access token this close to its expiry counts as expired: the client
// signs in again, and with an active Keycloak login the user is back on the same page without a password.
const ACCESS_TOKEN_EXPIRY_MARGIN_IN_SECONDS = 30;

const getCurrentTimeInSeconds = () => Math.floor(Date.now() / 1000);

const {
    OAUTH2_ACTIVE,
    OAUTH2_CLIENT_ID,
    OAUTH2_CLIENT_SECRET,
    NEXTAUTH_PROVIDER_ID,
    NEXTAUTH_PROVIDER_NAME,
    OIDC_CONF_FULL_WELL_KNOWN_URL,
} = getEnvironmentVariables([
    'OAUTH2_ACTIVE',
    'OAUTH2_CLIENT_ID',
    'OAUTH2_CLIENT_SECRET',
    'NEXTAUTH_PROVIDER_ID',
    'NEXTAUTH_PROVIDER_NAME',
    'OIDC_CONF_FULL_WELL_KNOWN_URL',
]);

const isOauth2Enabled = OAUTH2_ACTIVE?.toLowerCase() != 'false';

const token_endpoint_auth_method = OAUTH2_CLIENT_SECRET
    ? 'client_secret_basic'
    : 'none';

const wfoProvider: OAuthConfig<WfoUserProfile> = {
    id: NEXTAUTH_PROVIDER_ID,
    name: NEXTAUTH_PROVIDER_NAME,
    type: 'oauth',
    clientId: OAUTH2_CLIENT_ID,
    clientSecret: OAUTH2_CLIENT_SECRET || undefined,
    wellKnown: OIDC_CONF_FULL_WELL_KNOWN_URL,
    authorization: { params: { scope: 'openid profile' } },
    idToken: true,
    checks: ['pkce', 'state'],
    userinfo: {
        // For our SURF specific implementation we need to manually call the userinfo endpoint
        // OIDC-proxy add extra scopes to be used during the policy check with our Open Policy Agent
        request: async (context) => {
            const { client, tokens } = context;

            if (!context.provider.wellKnown || !tokens.access_token) {
                return {};
            }

            return await client.userinfo(tokens.access_token);
        },
    },
    profile(profile) {
        return {
            id: profile.sub,
            name: profile.name ?? profile.preferred_username,
            email: profile.email,
        };
    },
    client: {
        token_endpoint_auth_method,
        response_types: ['code'],
    },
};

export const authOptions: AuthOptions = {
    providers: isOauth2Enabled ? [wfoProvider] : [],
    callbacks: {
        async jwt({ token, account, profile }) {
            // The "account" is only available right after signing in -- adding useful data to the token
            if (account) {
                token.accessToken = account.access_token;
                token.accessTokenExpiresAt = account.expires_at;
                token.profile = profile;
                token.idToken = account.id_token;
            }
            return token;
        },
        async session({ session, token }: { session: WfoSession; token: JWT }) {
            // Assign data to the session to be available in the client through the useSession hook
            const wfoToken = token as WfoJwt;
            session.profile = token.profile as WfoUserProfile | undefined;
            session.accessTokenExpiresAt = wfoToken.accessTokenExpiresAt;

            // The provider may not return an expiry. Then we cannot tell that the token is expired, so we keep it.
            const isExpired =
                !!wfoToken.accessTokenExpiresAt &&
                getCurrentTimeInSeconds() >=
                    wfoToken.accessTokenExpiresAt -
                        ACCESS_TOKEN_EXPIRY_MARGIN_IN_SECONDS;
            // The error tells the client to sign in again. An empty access token stops the client from calling the
            // API with a token that fails, because every failed call would sign the user out.
            if (isExpired) {
                session.error = 'AccessTokenExpired';
            }
            session.accessToken =
                wfoToken.accessToken && !isExpired
                    ? String(wfoToken.accessToken)
                    : '';

            return session;
        },
    },
    events: {
        async signOut({ token }) {
            // Nextauth does not signOut at the issuer (Keycloak / SURF Connext)
            // In this signOut callback we sign out at the issuers based on the
            // data provided by the well-known endpoint
            const wfoToken = token as WfoJwt;

            // The well-known configuration is not available in the signOut callback
            const wellKnownUrl = new URL(OIDC_CONF_FULL_WELL_KNOWN_URL);
            const wellKnown = await fetch(wellKnownUrl);
            const { end_session_endpoint } = await wellKnown.json();

            // Signing out at the issuer
            const logOutUrl = new URL(end_session_endpoint);
            if (wfoToken.idToken) {
                logOutUrl.searchParams.set('id_token_hint', wfoToken.idToken);
            }
            await fetch(logOutUrl);
        },
    },
};
export default NextAuth(authOptions);
