import {
    useGetOrchestratorConfig,
    useWfoSession,
} from '@orchestrator-ui/orchestrator-ui-components';

import { hasSurfWirelessScope } from './hasSurfWirelessScope';

/**
 * Whether the SURFwireless pages are shown to the current user.
 *
 * Only hides them: the backend refuses the SURFwireless queries to a token without the scope
 * regardless. With auth off there is no token and no scope, so everything is shown, as the
 * backend then allows it too.
 */
export const useSurfWirelessAccess = (): boolean => {
    const { authActive } = useGetOrchestratorConfig();
    const { session } = useWfoSession();
    return !authActive || hasSurfWirelessScope(session?.profile?.scope);
};
