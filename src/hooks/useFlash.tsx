import { useEffect, useRef, useState } from "react";

/**
 * useFlash
 *
 * Detects whether a numeric value increased or decreased
 * compared to the previous render.
 *
 * Returns:
 *  - "up"   → value increased
 *  - "down" → value decreased
 *  - null   → no change / flash finished
 */
const useFlash = (value: number) => {
  // Current flash state shown in the UI
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  // Store the previous value without triggering a re-render
  const prevValue = useRef(value);

  useEffect(() => {
    const previous = prevValue.current;

    // If nothing changed, do nothing
    if (value === previous) return;

    // Determine the direction of the change
    const direction = value > previous ? "up" : "down";

    // Trigger flash
    setFlash(direction);

    // Update stored previous value
    prevValue.current = value;

    // Clear flash after a short delay
    const timer = setTimeout(() => {
      setFlash(null);
    }, 300);

    // Cleanup if value changes before timer finishes
    return () => clearTimeout(timer);
  }, [value]);

  return flash;
};

export default useFlash;