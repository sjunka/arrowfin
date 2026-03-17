import React from "react";
import { type Level } from "../hooks/useMockWebSocket";
import useFlash from "../hooks/useFlash";

/**
 * Returns the background color used when a value changes.
 * - green flash → value increased
 * - red flash   → value decreased
 */
const getFlashColor = (flash: "up" | "down" | null) => {
  if (flash === "up") return "rgba(34, 197, 94, 0.4)";
  if (flash === "down") return "rgba(239, 68, 68, 0.4)";
  return "transparent";
};

/**
 * Simulate placing an order when a user clicks a level.
 * In a real app this would call a trading API.
 */
const placeOrder = (side: "Buy Limit" | "Sell Limit", price: number) => {
  alert(`${side} @ ${price}`);
};

const Row = React.memo(({ level }: { level: Level }) => {
  /**
   * Detect if the bid or ask changed compared to the previous tick.
   * The hook returns:
   *  - "up"   → value increased
   *  - "down" → value decreased
   *  - null   → no change
   */
  const bidFlash = useFlash(level.bid);
  const askFlash = useFlash(level.ask);

  /**
   * Click handlers for placing simulated orders.
   * Only fire if a value exists at that level.
   */
  const handleBidClick = () => {
    if (level.bid) {
      placeOrder("Buy Limit", level.price);
    }
  };

  const handleAskClick = () => {
    if (level.ask) {
      placeOrder("Sell Limit", level.price);
    }
  };

  return (
    <tr className="border-b border-gray-100">
      {/* Price column */}
      <td
        className={`py-1 px-2 font-mono ${
          level.ask ? "text-red-500" : "text-green-600"
        }`}
      >
        {level.price}
      </td>

      {/* Bid size column */}
      <td
        className="py-1 px-2 text-right font-mono text-green-600 cursor-pointer"
        style={{
          backgroundColor: getFlashColor(bidFlash),
          transition: "background-color 0.3s",
        }}
        onClick={handleBidClick}
      >
        {level.bid || "—"}
      </td>

      {/* Ask size column */}
      <td
        className="py-1 px-2 text-right font-mono text-red-500 cursor-pointer"
        style={{
          backgroundColor: getFlashColor(askFlash),
          transition: "background-color 0.3s",
        }}
        onClick={handleAskClick}
      >
        {level.ask || "—"}
      </td>
    </tr>
  );
});

export default Row;