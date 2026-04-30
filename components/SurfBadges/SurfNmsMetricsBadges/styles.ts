import { CSSProperties } from 'react';

import { saturate, shade, tint } from '@elastic/eui';

export const getBlinkColor = (color: string, isDarkModeActive: boolean) =>
    isDarkModeActive
        ? tint(saturate(color, 0.4), 0.2)
        : shade(saturate(color, 0.4), 0.2);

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
    const metricBadgeSmallContainerStyle: CSSProperties = {
        ...metricBadgeContainerStyle,
        width: '40px',
    };

    const metricBadgeStyle: CSSProperties = {
        width: 55,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingInline: '2px',
    };

    const metricBadgeValueStyle: CSSProperties = {
        display: 'flex',
        alignItems: 'center',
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
        transition: 'background-color 0.2s ease',
    };

    const badgeStyleMedium: CSSProperties = {
        ...badgeStyle,
        width: 70,
    };

    const arrowStyle: CSSProperties = {
        paddingLeft: '1px',
        display: 'flex',
    };

    return {
        metricBadgeContainerStyle,
        metricBadgeMediumContainerStyle,
        metricBadgeSmallContainerStyle,
        metricBadgeStyle,
        metricBadgeValueStyle,
        metricRowStyle,
        badgeStyle,
        badgeStyleMedium,
        arrowStyle,
    };
};
