# ShopLedger

A local Node.js point-of-sale demo for exploring GST invoices, coupon limits, inventory and Khata credit. This repository is a sanitized adaptation of the ShopLedger workshop application. Its history begins with the public demo import.

## Run locally

Install Node.js 22 with npm. Extract the release ZIP and open a terminal in the folder containing package.json.

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:3000/ and stop the server with Ctrl+C. No credentials or database service are needed. On Windows PowerShell, use npm.cmd if script execution is disabled.

## Verify invoice calculations

- Open [invoice 1002](http://127.0.0.1:3000/orders/1002/invoice). SAVE10 reduces INR 1,020 by 102 before tax. GST is INR 45.90 and the invoice total is INR 963.90.
- Open [invoice 1004](http://127.0.0.1:3000/orders/1004/invoice). The INR 150 cap applies and the total is INR 2,194.50.
- The [GST audit API](http://127.0.0.1:3000/api/reports/gst-reconciliation) should report four sample orders and zero mismatches.

Checkout and invoice rendering both call pricing.computeTotals(). See [architecture](docs/architecture.svg), [tests](test/invoice.test.js) and [contributor notes](AGENTS.md).

## Demo limits

Use fictional data only. Orders and payments update data/db.json on disk. Extract a fresh copy to reset. The app lacks production authentication and uses current tax and coupon settings for reprints. Keep it on loopback. The demo omits the workshop admin export route.
