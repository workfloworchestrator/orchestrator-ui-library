import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfWirelessCustomersListStyles = ({
    theme,
}: WfoThemeHelpers) => {
    const selectableStyle = css({
        height: `${theme.base * 4}vh`,
    });

    const searchContainerStyle = css({
        position: 'relative',
    });

    // Sits inside the search field rather than beside it, so the list keeps its full width.
    const sortButtonStyle = css({
        position: 'absolute',
        right: theme.size.s,
        top: '50%',
        transform: 'translateY(-50%)',
    });

    return {
        selectableStyle,
        searchContainerStyle,
        sortButtonStyle,
    };
};
