# ShopLedger

## Stack
- Node.js with CommonJS modules.
- Express 4 serves the API and `public/`; `body-parser` parses JSON request bodies.
- Browser UI uses HTML, CSS, and JavaScript.
- Application data is stored in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js` — lists customers and records Khata settlements.
- `routes/orders.js` — lists, retrieves, creates, and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export routes.
- `lib/coupons.js` — normalizes, validates, and calculates coupon discounts.
- `lib/dates.js` — provides date keys and fiscal year calculation.
- `lib/inventory.js` — finds products, checks stock, reserves/releases stock, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — reads customer accounts, charges/reverses Khata orders, and records settlements.
- `lib/orders.js` — adds, finds, lists, and cancels orders.
- `lib/pricing.js` — calculates subtotals, discounts, GST, and order totals.
- `lib/reports.js` — builds dashboard summaries and GST reconciliation.
- `lib/store.js` — reads/writes the JSON database and appends audit entries.
- `lib/tax.js` — resolves GST rates/slabs and splits tax into CGST/SGST.

## Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test`.
- `package.json` currently defines no test files or test script beyond a placeholder `npm test` failure.

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
