import { useEffect, useState } from "react";

/**
 * The value once it has stayed the same for `delay` milliseconds: a search
 * box asks the API when typing pauses, not on every key
 */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
