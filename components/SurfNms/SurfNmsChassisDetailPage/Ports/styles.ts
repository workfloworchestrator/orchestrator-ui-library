import { CSSProperties } from 'react';

export const getStyles = () => {
    const metricBadgeContainerStyle: CSSProperties = {
        width: '56px',
        display: 'inline-flex',
        justifyContent: 'center',
    };

    const metricBadgeStyle: CSSProperties = {
        width: 54,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingInline: '2px',
    };

    const metricBadgeValueStyle: CSSProperties = {
        display: 'block',
        textAlign: 'center',
        whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums',
    };

    return {
        metricBadgeContainerStyle,
        metricBadgeStyle,
        metricBadgeValueStyle,
    };
};
