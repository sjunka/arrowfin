import useMockWebSocket from "../hooks/useMockWebSocket";
import Row from "./Row";

const PriceGrid = () => {
  // Subscribe to the mock websocket feed.
  // This returns a Map of price levels that updates every ~150ms.
  const book = useMockWebSocket();

  // Convert the Map into an array so React can iterate over it.
  // Each item represents one price level in the order book.
  const levels = [...book.values()];

  return (
    // Main table container for the price grid
    <table className="w-full text-sm border-collapse">
      <thead>
        {/* Column headers */}
        <tr className="text-left text-gray-500 border-b">
          <th className="py-1 px-2 font-medium">Price</th>
          <th className="py-1 px-2 font-medium text-right">Bid Size</th>
          <th className="py-1 px-2 font-medium text-right">Ask Size</th>
        </tr>
      </thead>

      <tbody>
        {/* Render one Row component per price level */}
        {levels.map((level) => (
          // price is used as a unique key because each level has a unique price
          <Row key={level.price} level={level} />
        ))}
      </tbody>
    </table>
  );
};

export default PriceGrid;