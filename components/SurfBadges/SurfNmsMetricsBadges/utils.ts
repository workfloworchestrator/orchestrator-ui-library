import { useEffect, useRef, useState } from 'react';

import { EuiLoadingSpinnerSize } from '@elastic/eui/src/components/loading/loading_spinner';
import { WfoBadgeProps } from '@orchestrator-ui/orchestrator-ui-components';

const LOADING_TIMEOUT_MS = 15000;

export const mapBadgeSizeToLoadingSpinnerSize = (
    size?: WfoBadgeProps['size'],
): EuiLoadingSpinnerSize => (size === 'm' ? 'm' : 's');

export const useLoadingTimeout = (): boolean => {
    const [timeoutReached, setTimeoutReached] = useState(false);
    useEffect(() => {
        const timer = setTimeout(
            () => setTimeoutReached(true),
            LOADING_TIMEOUT_MS,
        );
        return () => clearTimeout(timer);
    }, []);
    return timeoutReached;
};

export const useTemporaryHighlightOnChange = <T>(value: T) => {
    const prevTrafficRef = useRef<T | undefined>(value);
    const [highlight, setHighlight] = useState(false);

    useEffect(() => {
        const prevTraffic = prevTrafficRef.current;

        if (
            prevTraffic !== undefined &&
            value !== undefined &&
            prevTraffic !== value
        ) {
            setHighlight(true);

            const timeout = setTimeout(() => {
                setHighlight(false);
            }, 500);

            prevTrafficRef.current = value;
            return () => clearTimeout(timeout);
        }

        prevTrafficRef.current = value;
    }, [value]);

    return {
        highlight,
    };
};
