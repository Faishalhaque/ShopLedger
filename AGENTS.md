# Repository Guidelines

## Project Structure

ShopLedger is a Node.js and Express point-of-sale app. `server.js` mounts the four routers in `routes/` under `/api` and handles printable invoices at `/orders/:id/invoice`. Keep HTTP handling in the routers and business rules in `lib/`. See `docs/architecture.svg` for the order flow.

The browser uses `routes/public/index.html`, `js/app.js`, and `css/style.css` under that directory.

## Local Development

Run commands from the directory containing `package.json`. No build step is configured.

- `npm install` installs Express and body-parser.
- `npm start` runs `node server.js` on port 3000 unless `PORT` is set.
- `node --check lib/invoice.js` checks syntax without starting the server.
- `npm test` runs the Node test suite.

## Coding Style

Follow the existing CommonJS style with `require()`, `exports`, two-space indentation, single quotes, and semicolons. Use lowercase module names such as `pricing.js` and camelCase functions such as `computeTotals()`. No linter or formatter is configured.

## Testing Guidelines

Invoice regression tests live in test/invoice.test.js. For new tests, prefer Node’s built-in test runner and files such as `test/pricing.test.js`. Run them with `node --test` on a compatible Node version.

Use in-memory fixtures. Order and settlement requests rewrite `data/db.json` through `lib/store.js`. Avoid committing local transactions or customer details.

Keep checkout and invoices on `pricing.computeTotals()`. For billing changes, compare line taxes, discounts, and totals. Order #1002 should produce ₹45.90 GST and ₹963.90 total. Order #1004 should cap SAVE10 at ₹150.

## Commits and Pull Requests

Prefer short imperative subjects such as `Fix Khata settlement rounding`. In pull requests, link the relevant issue, describe the behavior change, and list checks performed. Include screenshots for UI changes and before-and-after figures for billing fixes.