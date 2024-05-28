import NextAuth, { AuthOptions } from 'next-auth';
import { JWT } from 'next-auth/jwt';
import { OAuthConfig } from 'next-auth/providers';

import {
    WfoSession,
    WfoUserProfile,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    getEnvironmentVariable,
    getMultipleEnvironmentVariables,
} from '@/utils/getEnvironmentVariables';

type WfoJwt = JWT & {
    idToken: string;
};

// Todo avoid process.env
// const authActive = process.env.AUTH_ACTIVE?.toLowerCase() != 'false';
const authActive =
    getEnvironmentVariable({ key: 'AUTH_ACTIVE' })?.toLowerCase() != 'false';
// Auth related environment variables, these are conditionally required
const {
    NEXTAUTH_CLIENT_ID,
    NEXTAUTH_CLIENT_SECRET,
    NEXTAUTH_ID,
    NEXTAUTH_ISSUER,
    NEXTAUTH_WELL_KNOWN_OVERRIDE,
} = getMultipleEnvironmentVariables({
    NEXTAUTH_CLIENT_ID: {
        key: 'NEXTAUTH_CLIENT_ID',
        isRequired: authActive,
    },
    NEXTAUTH_CLIENT_SECRET: {
        key: 'NEXTAUTH_CLIENT_SECRET',
        isRequired: authActive,
    },
    NEXTAUTH_ID: { key: 'NEXTAUTH_ID', isRequired: authActive },
    NEXTAUTH_ISSUER: { key: 'NEXTAUTH_ISSUER', isRequired: authActive },
    NEXTAUTH_WELL_KNOWN_OVERRIDE: {
        key: 'NEXTAUTH_WELL_KNOWN_OVERRIDE',
        isRequired: authActive,
    },
});

const token_endpoint_auth_method = NEXTAUTH_CLIENT_SECRET
    ? 'client_secret_basic'
    : 'none';

const wfoProvider: OAuthConfig<WfoUserProfile> = {
    id: NEXTAUTH_ID || '',
    name: NEXTAUTH_ID || '',
    type: 'oauth',
    clientId: NEXTAUTH_CLIENT_ID || '',
    clientSecret: NEXTAUTH_CLIENT_SECRET || undefined,
    wellKnown:
        NEXTAUTH_WELL_KNOWN_OVERRIDE ??
        `${NEXTAUTH_ISSUER || ''}/.well-known/openid-configuration`,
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
    providers: authActive ? [wfoProvider] : [],
    callbacks: {
        async jwt({ token, account, profile }) {
            // The "account" is only available right after signing in -- adding useful data to the token
            if (account) {
                token.accessToken = account.access_token;
                token.profile = profile;
                token.idToken = account.id_token;
            }
            return token;
        },
        async session({ session, token }: { session: WfoSession; token: JWT }) {
            // Assign data to the session to be available in the client through the useSession hook
            session.profile = token.profile as WfoUserProfile | undefined;
            session.accessToken = token.accessToken
                ? String(token.accessToken)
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
            const wellKnownUrl = new URL(
                NEXTAUTH_WELL_KNOWN_OVERRIDE ??
                    `${NEXTAUTH_ISSUER || ''}/.well-known/openid-configuration`,
            );
            const wellKnown = await fetch(wellKnownUrl);
            const { end_session_endpoint } = await wellKnown.json();

            // Signing out at the issuer
            const logOutUrl = new URL(end_session_endpoint);
            logOutUrl.searchParams.set('id_token_hint', wfoToken.idToken);
            await fetch(logOutUrl);
        },
    },
};
export default NextAuth(authOptions);
