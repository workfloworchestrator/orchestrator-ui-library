import React, { FC, ReactNode, useEffect, useState } from 'react';

import { join } from 'lodash';

import { LoadedPolicy, loadPolicy } from '@open-policy-agent/opa-wasm';
import {
    WfoAuth,
    WfoLogoSpinner,
    useGetOrchestratorConfig,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import { useGetSurfConfig } from '@/contexts';

// Resources that stay closed when the policy cannot decide. Everything else falls back to allowed, but the agent
// chat is meant for a few groups only, and a policy bundle that fails to load must not hand it to everyone.
const DENIED_WITHOUT_POLICY: ReadonlySet<string> = new Set([
    PolicyResourceSurf.AGENT_CHAT,
]);

export type WfoAuthWithPolicyProps = {
    children: ReactNode;
};

export enum PolicyLoadingStatus {
    LOADING = 'loading',
    SUCCESS = 'success',
    FAILED = 'failed',
    NOT_LOADED = 'notLoaded',
}

type Policy =
    | {
          loadedPolicy: LoadedPolicy;
          policyLoadingStatus: PolicyLoadingStatus.SUCCESS;
      }
    | {
          loadedPolicy: null;
          policyLoadingStatus:
              | PolicyLoadingStatus.LOADING
              | PolicyLoadingStatus.FAILED
              | PolicyLoadingStatus.NOT_LOADED;
      };

export const SurfAuthWithPolicy: FC<WfoAuthWithPolicyProps> = ({
    children,
}) => {
    const { authActive } = useGetOrchestratorConfig();
    const { openPolicyAgent } = useGetSurfConfig();
    const { status: sessionStatus, session } = useWfoSession({
        required: authActive,
    });

    const [policy, setPolicy] = useState<Policy>({
        loadedPolicy: null,
        policyLoadingStatus: PolicyLoadingStatus.LOADING,
    });

    useEffect(() => {
        const getPolicy = async () => {
            try {
                const { publicBundleUrl, clientId } = openPolicyAgent;
                const policyResult = await fetch(
                    `${publicBundleUrl}/${clientId}`,
                );

                const policyWasm = await policyResult.arrayBuffer();
                const loadedPolicy = await loadPolicy(policyWasm);

                setPolicy({
                    loadedPolicy,
                    policyLoadingStatus: PolicyLoadingStatus.SUCCESS,
                });
            } catch {
                setPolicy({
                    loadedPolicy: null,
                    policyLoadingStatus: PolicyLoadingStatus.FAILED,
                });
            }
        };

        // When auth is disabled, the policy should not be loaded
        if (!authActive) {
            setPolicy({
                loadedPolicy: null,
                policyLoadingStatus: PolicyLoadingStatus.NOT_LOADED,
            });
            return;
        }

        getPolicy();
    }, [authActive, openPolicyAgent]);

    const isAllowedHandler = (routerPath: string, resource?: string) => {
        if (
            session &&
            policy.policyLoadingStatus === PolicyLoadingStatus.SUCCESS
        ) {
            const { profile } = session;

            // Fix unexpected scope array
            if (profile && Array.isArray(profile.scope)) {
                profile.scope = join(profile.scope, ' ');
            }

            const policyInput = {
                resource: resource ?? routerPath,
                active: true,
                client_id: openPolicyAgent.clientId,
                method: 'GET',
                ...profile,
            };
            const policyTestResult = policy.loadedPolicy.evaluate(policyInput);

            return policyTestResult[0].result === true;
        }

        // By default the handler allows everything when session is null or when
        // the policy is not available (failed or not loaded)
        return !DENIED_WITHOUT_POLICY.has(resource ?? routerPath);
    };

    if (
        policy.policyLoadingStatus === PolicyLoadingStatus.LOADING ||
        sessionStatus === 'loading'
    ) {
        return <WfoLogoSpinner />;
    }

    return authActive ? (
        <WfoAuth isAllowedHandler={isAllowedHandler}>{children}</WfoAuth>
    ) : (
        <WfoAuth>{children}</WfoAuth>
    );
};
