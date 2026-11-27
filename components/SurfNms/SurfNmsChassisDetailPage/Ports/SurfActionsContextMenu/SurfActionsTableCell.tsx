import React, { FC } from 'react';

import {
    WfoWrench,
    useOrchestratorTheme,
    useWithOrchestratorTheme,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PORT_SPEED_VCG } from '@/constants-surf';
import { NmsPortTableColumns } from '@/types';

import { SurfMaintenanceModeContextMenu } from '../SurfMaintenanceModeContextMenu';
import { getSurfActionsTableCellStyles } from './styles';

export type SurfActionsTableCellProps = Pick<
    NmsPortTableColumns,
    'subscriptionId' | 'speed' | 'isInMaintenanceMode'
>;

export const SurfActionsTableCell: FC<SurfActionsTableCellProps> = ({
    subscriptionId,
    speed,
    isInMaintenanceMode,
}) => {
    const { theme } = useOrchestratorTheme();
    const { cellStyle, getMaintenanceIconStyle } = useWithOrchestratorTheme(
        getSurfActionsTableCellStyles,
    );

    return (
        <div css={cellStyle}>
            {subscriptionId && (
                <SurfMaintenanceModeContextMenu
                    subscriptionId={subscriptionId}
                    isAllowedToToggleMaintenanceMode={speed === PORT_SPEED_VCG}
                    isInMaintenanceMode={isInMaintenanceMode}
                />
            )}
            <WfoWrench
                css={getMaintenanceIconStyle(
                    isInMaintenanceMode && speed === PORT_SPEED_VCG,
                )}
                width={16}
                height={16}
                color={theme.colors.danger}
            />
        </div>
    );
};
