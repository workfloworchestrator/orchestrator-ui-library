import React from 'react';

import { EuiLoadingSpinner } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfNmsTabCounter = ({ count }: { count?: number }) => {
    const { theme } = useOrchestratorTheme();
    return (
        <>
            {count ? (
                `(${count})`
            ) : (
                <EuiLoadingSpinner
                    size="s"
                    css={{ marginLeft: theme.size.xxs }}
                />
            )}
        </>
    );
};
