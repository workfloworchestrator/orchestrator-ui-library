import { css } from '@emotion/react';
import {
    TABLE_ROW_HEIGHT,
    WfoThemeHelpers,
} from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfActionsTableCellStyles = ({ theme }: WfoThemeHelpers) => {
    const cellStyle = css({
        display: 'flex',
        height: TABLE_ROW_HEIGHT,
        alignItems: 'center',
        gap: theme.size.s,
    });

    const getMaintenanceIconStyle = (isVisible: boolean) =>
        css({
            visibility: isVisible ? 'visible' : 'hidden',
        });

    return {
        cellStyle,
        getMaintenanceIconStyle,
    };
};
