# Server Actions called through TanStack Query mutations

Mutations are Next.js Server Actions (thin wrappers over the service layer), invoked as the `mutationFn` of TanStack Query mutations. Task lists are read through a single polled GET route handler into the TanStack Query cache, and optimistic updates are applied to that same cache. We do this because the same tasks render in several places at once (backlog grid, team in-progress grid, sidebar quick-view) and are refreshed by polling, so optimistic state and polled state must live in one cache to avoid flicker-back and stale-poll races.

## Considered Options

- **Server Actions + React `useOptimistic`**: rejected. `useOptimistic` is per-component; sharing optimistic state across the grids and sidebar, merging it with polled data, cancelling in-flight polls, and handling bulk edits would mean hand-building a second cache alongside the TanStack one already used for polling.
- **Route handlers for every mutation + TanStack mutations**: rejected. Same client behaviour as the chosen option, but adds an endpoint, validation, and fetch wrapper per mutation and drifts from Next.js conventions.

## Consequences

- Polling uses a GET route handler, not a Server Action: Server Actions are POST, uncached, and dispatched sequentially per client, so a polling action would queue behind (and delay) user mutations.
- `useOptimistic` is intentionally not used; don't "simplify" toward it.
- Optimistic updates (the current user's own actions) and polling (other users' changes) are separate concerns; they meet only at mutation settle, where the server's returned entity is written into the cache.
