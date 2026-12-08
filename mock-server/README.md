# Mock server

A copy of the challenge's [frontendchallengeserver](https://github.com/mosaic-avantos/frontendchallengeserver),
vendored so the app can be run with one command (`npm run dev:all` from the repo root).

It is a dependency-free Node HTTP server on port 3000 with a single route:

```
GET /api/v1/{tenantId}/actions/blueprints/{blueprintId}/graph   ->  graph.json
```

Any tenant / blueprint id returns the same `graph.json`. Every other route returns 404.

Only change from upstream: none to `index.js` or `graph.json`. This README was added.
