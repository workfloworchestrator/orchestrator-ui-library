#!/usr/bin/env node

/**
 * Debug the `isAllowed` function by evaluating the resource access for a given profile and bundle.
 * Currently read access / GET method is assumed.
 *
 * To use:
 *
 * 1. Download the orchestrator-client public bundle: curl 'https://oidc-proxy.automation.surf.net/api/v1/opa/public-bundle/orchestrator-client.automation.surf.net' -o bundle.wasm
 * 2. Log in to https://oidc-proxy.automation.surf.net/token-debug and copy your introspected profile to profile.json
 * 3. run `npm run opa /orchestrator/resource` to check how the bundle evaluates access to the specified resource for that profile and bundle
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { loadPolicy } from '@open-policy-agent/opa-wasm';

const CLIENT_ID = "orchestrator-client.automation.surf.net"

const [resource, profileArg, bundleArg] = process.argv.slice(2);

if (!resource) {
    console.error(
        'Usage: npm run opa <resource> [profile.json] [bundle.wasm]',
    );
    process.exit(2);
}

const defaultProfilePath = fileURLToPath(new URL('../profile.json', import.meta.url));
const defaultBundlePath = fileURLToPath(new URL('../bundle.wasm', import.meta.url));
const profilePath = profileArg ?? defaultProfilePath;
const bundlePath = bundleArg ?? defaultBundlePath;

try {
    const profile = JSON.parse(readFileSync(profilePath, 'utf8'));

    if (Array.isArray(profile.scope)) {
        // Match the UI's handling of an unexpected array-valued scope claim.
        profile.scope = profile.scope.join(' ');
    }

    const input = {
        resource,
        active: true,
        client_id: CLIENT_ID,
        method: 'GET',
        ...profile,
    };

    const policy = await loadPolicy(readFileSync(bundlePath));
    const result = policy.evaluate(input);
    const allowed = result?.[0]?.result === true;

    console.log(`${allowed ? 'ALLOW' : 'DENY'} ${profile.name} GET ${JSON.stringify(resource)}`);
    process.exitCode = allowed ? 0 : 1;
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 2;
}
