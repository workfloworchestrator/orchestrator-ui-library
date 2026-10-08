import { css } from '@emotion/react';
import { WfoThemeHelpers } from '@orchestrator-ui/orchestrator-ui-components';

export const getSurfNmsFibersListStyles = ({ theme }: WfoThemeHelpers) => {
    const corelinksCellStyle = css({
        paddingBlock: theme.size.s,
        whiteSpace: 'normal',
    });

    const noCorelinksStyle = css({
        alignItems: 'center',
        color: theme.colors.link,
        display: 'flex',
        gap: theme.size.xs,
        justifyContent: 'center',
    });

    const corelinksListStyle = css({
        display: 'grid',
        rowGap: theme.size.xs,
        listStyle: 'none',
        margin: 0,
        padding: 0,
    });

    const corelinkItemStyle = css({
        display: 'flex',
        alignItems: 'center',
        gap: theme.size.xs,
        minWidth: 0,
    });

    const corelinkLinkStyle = css({
        minWidth: 0,
        overflowWrap: 'anywhere',
    });

    const maintenanceIconStyle = css({
        display: 'inline-flex',
        flexShrink: 0,
    });

    return {
        corelinksCellStyle,
        noCorelinksStyle,
        corelinksListStyle,
        corelinkItemStyle,
        corelinkLinkStyle,
        maintenanceIconStyle,
    };
};
