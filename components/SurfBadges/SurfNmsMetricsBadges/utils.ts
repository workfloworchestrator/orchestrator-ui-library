import { useEffect, useRef, useState } from 'react';

const LOADING_TIMEOUT_MS = 15000;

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
