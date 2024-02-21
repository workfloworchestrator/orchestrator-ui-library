import React, { FC, ReactNode, useContext, useEffect, useState } from 'react';

import { LoadedPolicy, loadPolicy } from '@open-policy-agent/opa-wasm';
import {
    OrchestratorConfigContext,
    WfoAuth,
    WfoLoading,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfigContext } from '@/contexts/SurfConfigContext';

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

export const WfoAuthWithPolicy: FC<WfoAuthWithPolicyProps> = ({ children }) => {
    const { authActive } = useContext(OrchestratorConfigContext);
    const { openPolicyAgent } = useContext(SurfConfigContext);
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
            } catch (e) {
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

            const policyInput = {
                resource: resource ?? routerPath,
                active: true,
                client_id: openPolicyAgent.clientId,
                method: 'GET',
                ...profile,
            };
            const policyTestResult = policy.loadedPolicy.evaluate(policyInput);

            // Todo: Remove before PR
            // eslint-disable-next-line no-console
            console.info('Policy Result', {
                resource,
                routerPath,
                policyInput,
                firstPolicyResult: policyTestResult[0].result === true,
                policyTestResult,
            });

            return policyTestResult[0].result === true;
        }

        // By default the handler allows everything when session is null or when
        // the policy is not available (failed or not loaded)
        return true;
    };

    if (
        policy.policyLoadingStatus === PolicyLoadingStatus.LOADING ||
        sessionStatus === 'loading'
    ) {
        return <WfoLoading />;
    }

    return authActive ? (
        <WfoAuth isAllowedHandler={isAllowedHandler}>{children}</WfoAuth>
    ) : (
        <WfoAuth>{children}</WfoAuth>
    );
};
