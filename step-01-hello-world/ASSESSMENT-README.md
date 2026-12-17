# Business Inventory & Sales MCP Assistant

## Overview

This project extends the existing remote MCP server from Step 01 with read-only tools for a small retail business. It is built in TypeScript with the Model Context Protocol SDK, Zod input validation, and Cloudflare Workers using Streamable HTTP.

The current implementation uses illustrative in-memory sample data. It is intentionally not connected to a real inventory database.

## MCP tools

| Tool | Purpose |
|---|---|
| `search_products` | Find products by name/SKU and optional category |
| `get_product_details` | Retrieve a product's full details using product ID or SKU |
| `check_stock` | Check quantity and classify stock as in-stock, low-stock, or out-of-stock |
| `get_low_stock_products` | List products at/below reorder levels; optional shared threshold |
| `sales_inventory_summary` | Summarize product count, stock units/value, low stock, orders, units sold, and revenue |

The existing `greet` and `get_time` tools from Step 01 remain in place.

## Requirements

- Node.js (use a currently supported LTS release)
- npm
- Cloudflare account only for deployment; local tests can be run using Wrangler's test environment

## Setup and run

From the `step-01-hello-world` directory:

```powershell
npm.cmd ci
npm.cmd run dev
```

The local MCP endpoint is:

`http://127.0.0.1:8787/mcp`

## Typecheck and tests

```powershell
npm.cmd run typecheck
npm.cmd test
```

Tests cover product search, stock status, low-stock results, sales/inventory totals, and an unknown product error. The original Step 01 greeting/concurrency tests are retained.

## Sample data

The implementation includes eight illustrative products across Grocery, Kitchen, Stationery, and Office categories, plus six sample sales records. Monetary values are expressed in USD. The dataset is stored in the Worker source for assessment demonstration only.

## Technical decisions

- **MCP tools:** Business capabilities are exposed as separate, named tools so an MCP client can choose the appropriate operation.
- **TypeScript and Zod:** Input schemas enforce types and reasonable limits; the schemas also provide tool input definitions.
- **Read-only annotations:** The inventory and sales tools do not mutate stock or sales records.
- **Recoverable errors:** Unknown product IDs return an MCP tool error with a helpful next step instead of failing the server.
- **Stateless request handling:** This retains the Step 01 request-scoped MCP server factory.
- **Sample data over database:** In-memory records keep the assessment small and runnable. A production system should use persistent storage such as Cloudflare D1 and implement authentication/authorization.

## Security awareness and limitations

- Do not put API keys, credentials, or private business data into the repository.
- The current Worker endpoint is unauthenticated as in the Step 01 exercise; do not expose real business data until access controls are added.
- Inputs are validated and bounded by Zod.
- Tools are read-only; no inventory write or sale-creation operation is exposed.
- Static sample data is not durable and is not suitable for a live business.

## Candidate contribution and AI-use disclosure

Candidate contribution: extend and review the existing Step 01 MCP server by implementing the inventory/sales tool schemas and handlers, sample records, tests, and assessment documentation. The candidate should personally run the commands, inspect the diffs, and be able to explain the design and test results in a walkthrough.

AI assistance disclosure: AI assistance was used to help draft and review implementation code, tests, and documentation. The candidate should verify the implementation locally, understand the code, and accurately describe which parts were modified and tested.

## 3–5 minute demo walkthrough

1. Briefly explain the MCP server and its `/mcp` endpoint.
2. Call `search_products` for “tea” and show the product details returned.
3. Call `check_stock` for `P-1002`, then for `P-1008` to show low/out-of-stock cases.
4. Call `get_low_stock_products` and describe reorder levels.
5. Call `sales_inventory_summary` and explain the totals.
6. Call `get_product_details` with an unknown ID to demonstrate recoverable error handling.
7. Mention sample-data limitations and how D1/authentication would be introduced for production.

## Deployment

After reviewing, testing, and logging in to the intended Cloudflare account:

```powershell
npm.cmd run deploy
```

The existing Step 01 Worker deployment configuration is retained. Consider deploying this assessment as a separate Worker name and endpoint to avoid overwriting the earlier demo.
