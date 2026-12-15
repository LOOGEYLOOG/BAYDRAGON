# Running Baydragon on Replit

The project is a static HTML, CSS, and JavaScript site served by a zero-dependency Node.js server.

- Replit workflow: `node tools/serve.mjs 5000`
- The workflow serves the site preview on port 5000.
- To run locally, use `node tools/serve.mjs` (port 8080 by default).
- To regenerate catalogue data, run `node tools/build-data.mjs`.

No environment secrets or external services are required to start the preview. Payment processing, real accounts, live inventory, email, and other backend-dependent features are demo-only and need separate service integrations.
