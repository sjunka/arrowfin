 import { useState, useEffect } from "react";

/**
 * Represents one price level in the order book.
 */
export interface Level {
  price: number;
  bid: number;
  ask: number;
}

/**
 * Fixed list of prices shown in the grid.
 * Top prices are asks, bottom prices are bids.
 */
const LEVELS = [
  83450, 83440, 83430, 83420, 83410,
  83400, 83390, 83380, 83370, 83360,
  83350, 83340, 83330, 83320, 83310,
  83300, 83290, 83280, 83270, 83260,
];

/**
 * Generate a random integer in a range.
 * Used to simulate changing order sizes.
 */
const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const useMockWebSocket = () => {

  /**
   * Order book stored as a Map:
   * price → Level
   *
   * Map is used instead of an array because:
   * - fast updates by price
   * - easier to replace individual levels
   */
  const [book, setBook] = useState<Map<number, Level>>(() => {

    // Create the initial order book
    return new Map(
      LEVELS.map((price, index) => [
        price,
        {
          price,

          // Bottom half → bids
          bid: index >= 10 ? rand(100, 999) : 0,

          // Top half → asks
          ask: index < 10 ? rand(100, 999) : 0,
        },
      ])
    );
  });

  useEffect(() => {

    /**
     * Simulate a websocket updating the order book.
     * Runs every 150ms.
     */
    const id = setInterval(() => {
      setBook((prevBook) => {

        // Copy previous Map to keep state immutable
        const nextBook = new Map(prevBook);

        /**
         * Update only a few random levels per tick.
         * Real exchanges rarely update the entire book at once.
         */
        for (let i = 0; i < 3; i++) {
          const price = LEVELS[rand(0, LEVELS.length - 1)];

          const level = nextBook.get(price)!;

          nextBook.set(price, {
            ...level,

            // If a bid exists, change its size
            bid: level.bid ? rand(100, 999) : 0,

            // If an ask exists, change its size
            ask: level.ask ? rand(100, 999) : 0,
          });
        }

        return nextBook;
      });

    }, 150);

    // Cleanup when component unmounts
    return () => clearInterval(id);

  }, []);

  return book;
};

export default useMockWebSocket;