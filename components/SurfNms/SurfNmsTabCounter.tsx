import React from 'react';

import { EuiLoadingSpinner } from '@elastic/eui';
import { useOrchestratorTheme } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfNmsTabCounter = ({
    count,
    isLoading,
}: {
    count?: number;
    isLoading?: boolean;
}) => {
    const { theme } = useOrchestratorTheme();
    return (
        <>
            {count !== undefined && !isLoading ? (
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
