import { CSSProperties } from 'react';

export const getNmsMetricStyles = () => {
    const metricBadgeContainerStyle: CSSProperties = {
        width: '56px',
        display: 'inline-flex',
        justifyContent: 'center',
    };
    const metricBadgeMediumContainerStyle: CSSProperties = {
        ...metricBadgeContainerStyle,
        width: '70px',
    };

    const metricBadgeStyle: CSSProperties = {
        width: 55,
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

    const metricRowStyle: CSSProperties = {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    };

    const badgeStyle: CSSProperties = {
        width: 55,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingInline: '2px',
    };

    const badgeStyleMedium: CSSProperties = {
        ...badgeStyle,
        width: 70,
    };

    return {
        metricBadgeContainerStyle,
        metricBadgeMediumContainerStyle,
        metricBadgeStyle,
        metricBadgeValueStyle,
        metricRowStyle,
        badgeStyle,
        badgeStyleMedium,
    };
};
