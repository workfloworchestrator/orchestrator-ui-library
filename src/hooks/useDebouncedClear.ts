import { useEffect, useState } from 'react';

export const useDebouncedClear = <T>(value: T | undefined, delay: number): T | undefined => {
  const [heldValue, setHeldValue] = useState(value);

  useEffect(() => {
    if (value !== undefined) {
      setHeldValue(value);
      return;
    }
    const timeout = setTimeout(() => setHeldValue(undefined), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);

  return value ?? heldValue;
};
