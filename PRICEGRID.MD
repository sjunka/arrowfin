# Price Grid --- Technical Documentation

## 1. State Management Strategy

This component uses **local React state (`useState`) and refs (`useRef`)
instead of a global store** like Context or Zustand.

### Why?

The data feed updates every **150ms**. If a global store were used,
every update would notify **all subscribers**, causing unnecessary
re-renders across the app.

Using **local state keeps updates contained**. Only the component that
owns the state re-renders.

### Why `useRef` is used in `useFlash`

`useRef` stores the **previous value** so the component can detect
changes.

``` tsx
const prevValue = useRef(value);
```

`useRef` is used instead of `useState` because:

-   `useRef` **does not trigger a re-render**
-   `useState` **would cause an extra render every tick**

At a **150ms update rate**, avoiding extra renders is important for
performance.

**Summary**

Local state is the right choice here because it is:

-   Simple
-   Predictable
-   Fast for high-frequency updates

------------------------------------------------------------------------

# 2. Scaling the UI (10 Workspaces)

The current design scales fairly well because each `Row` component is
wrapped in **`React.memo`**, so rows only re-render when their own data
changes.

However, each workspace currently runs its own `useMockWebSocket`, which
means **10 separate `setInterval` loops** running every 150ms.

To scale more efficiently:

## 2.1 Share the Data Feed

Instead of running multiple feeds, create **one shared feed** at the top
level and distribute it via Context or Zustand.

``` tsx
const BookContext = createContext<Map<number, Level>>(new Map());

const BookProvider = ({ children }) => {
  const book = useMockWebSocket();

  return (
    <BookContext.Provider value={book}>
      {children}
    </BookContext.Provider>
  );
};
```

This reduces:

-   CPU work
-   timers
-   duplicate network logic

## 2.2 Virtualize Rows

If 10 workspaces display 20 rows each, that is **200 DOM nodes updating
every 150ms**.

Use a virtualization library such as:

-   `react-window`
-   `react-virtual`

These libraries render **only the rows visible on screen**, reducing
rendering cost.

## 2.3 Slow Down Background Workspaces

Not every workspace needs to update at full speed.

Example:

-   **Active workspace:** 150ms updates
-   **Background workspaces:** 500ms--1000ms updates

This reduces unnecessary rendering while keeping the UI responsive.

------------------------------------------------------------------------

# 3. Error Handling (Lag and Disconnections)

Real WebSocket feeds can **lag, drop messages, or disconnect**. The UI
should detect and communicate this clearly.

A simple strategy uses **three layers of protection.**

## 3.1 Add Timestamps to Updates

Each price level should include a timestamp.

``` tsx
interface Level {
  price: number;
  bid: number;
  ask: number;
  timestamp: number;
}
```

You can then detect stale data.

``` tsx
const isStale = Date.now() - level.timestamp > 2000;
```

If updates stop arriving, the UI can flag the data as outdated.

## 3.2 Track Connection Status

The feed hook should expose a connection status.

``` tsx
const useMockWebSocket = () => {
  const [status, setStatus] = useState<
    "connected" | "lagging" | "disconnected"
  >("connected");

  const [book, setBook] = useState<Map<number, Level>>(new Map());

  return { book, status };
};
```

Example thresholds:

-   **2 seconds without updates → `lagging`**
-   **5 seconds without updates → `disconnected`**

## 3.3 Show Status in the UI

Users should always know if the feed is unhealthy.

``` tsx
{status === "lagging" && (
  <span className="text-yellow-500 text-xs">
    Feed lagging...
  </span>
)}

{status === "disconnected" && (
  <span className="text-red-500 text-xs">
    Disconnected — reconnecting
  </span>
)}
```

Never fail silently.

------------------------------------------------------------------------

# 4. Mentorship Notes (Code Review Best Practices)

These two rules prevent many common problems in React codebases.

## 4.1 Avoid Logic Inside JSX

Complex logic inside JSX quickly becomes hard to read and maintain.

**Bad**

``` tsx
<td style={{
  backgroundColor:
    flash === "up"
      ? "rgba(34,197,94,0.4)"
      : flash === "down"
      ? "rgba(239,68,68,0.4)"
      : "transparent"
}}>
```

**Better**

Move logic outside the JSX.

``` tsx
const getBackground = (flash) => { ... }

<td style={{ backgroundColor: getBackground(flash) }}>
```

**Rule of thumb**

If the JSX cannot be read **like a normal sentence**, move the logic
out.

## 4.2 One Hook = One Responsibility

Each hook should solve **one problem only**.

Example:

-   `useMockWebSocket` → manages the data feed
-   `useFlash` → manages UI flash state

Avoid mixing responsibilities.

If a hook:

-   handles networking **and**
-   manages UI effects

it becomes difficult to:

-   test
-   reuse
-   debug

**Good review question**

> "Can this hook be reused somewhere else without bringing unwanted
> behavior?"

If the answer is **no**, it probably needs to be split.
