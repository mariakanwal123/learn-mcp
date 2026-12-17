

# Business Inventory & Sales MCP Assistant

## Overview

This project implements a Business Inventory & Sales MCP Assistant using TypeScript and the Model Context Protocol (MCP).

The assistant provides read-only tools for searching products, retrieving product information, checking stock levels, identifying low-stock items, and reviewing sales and inventory summaries.

The server is deployed on Cloudflare Workers and communicates through the Streamable HTTP transport.

## MCP Tools

| Tool | Description |
|---|---|
| `greet` | Returns a greeting message. |
| `get_time` | Retrieves the current time. |
| `search_products` | Searches inventory products by name or keyword. |
| `get_product_details` | Retrieves detailed information about a product using its product ID. |
| `check_stock` | Checks a product’s current stock level and stock status. |
| `get_low_stock_products` | Lists products that require stock replenishment. |
| `sales_inventory_summary` | Provides an overall sales and inventory summary. |

## Requirements

- Node.js
- npm
- TypeScript
- MCP SDK
- Cloudflare Workers
- Wrangler CLI
- MCP Inspector

## Setup and Run

Navigate to the project directory:

```powershell
cd "C:\Users\SK Traders\Documents\GitHub\learn-mcp\step-01-hello-world"
```

Install dependencies:

```powershell
npm.cmd ci
```

Start the local development server:

```powershell
npm.cmd run dev
```

The local MCP endpoint is:

```text
http://127.0.0.1:8787/mcp
```

## Typecheck and Tests

Run TypeScript validation:

```powershell
npm.cmd run typecheck
```

Run automated tests:

```powershell
npm.cmd test
```

### Automated Testing Results

| Test Result | Status |
|---|---|
| Test files | 2 passed |
| Automated tests | 7 passed |
| Failed tests | 0 |

## MCP Inspector Testing

The MCP Inspector was used to connect to the MCP server and inspect and test the available tools.

The following inventory and sales functionalities were checked:

- Product search using `search_products`
- Product information retrieval using `get_product_details`
- Stock availability using `check_stock`
- Low-stock product identification using `get_low_stock_products`
- Sales and inventory metrics using `sales_inventory_summary`
- Greeting functionality using `greet`
- Time retrieval using `get_time`

### Validation Scenarios

The following scenarios were verified:

- Searching for products using keywords.
- Retrieving product details using valid product IDs.
- Checking stock availability for products.
- Identifying low-stock and out-of-stock products.
- Retrieving the sales and inventory summary.
- Handling invalid product IDs.
- Confirming that invalid requests return appropriate error messages.

### MCP Inspector Access

MCP Inspector was used locally for testing. Its local interface and API token are not included in this public README.

## Sample Data

The assistant uses sample inventory and sales data.

The current sample dataset contains:

- 8 inventory products
- 6 sales orders

The data is used to demonstrate inventory management and sales reporting functionality.

## Sample Sales and Inventory Summary

The deployed MCP server returned the following summary during verification:

| Metric | Result |
|---|---:|
| Product Count | 8 |
| Total Stock Units | 131 |
| Inventory Retail Value | $848.45 |
| Low-Stock Product Count | 4 |
| Sales Order Count | 6 |
| Units Sold | 17 |
| Total Sales Revenue | $115.22 USD |

These figures are based on the sample dataset.

## Technical Decisions

### TypeScript

TypeScript was used to provide type safety and maintainable code.

### MCP SDK

The MCP SDK was used to expose the business inventory and sales functions as MCP tools.

### Zod Validation

Zod validation is used to validate tool inputs and help prevent invalid requests.

### Cloudflare Workers

Cloudflare Workers provides a serverless deployment environment for the remote MCP server.

### Read-Only Operations

The tools retrieve and summarize inventory and sales information. They do not modify stock quantities, create sales orders, or update product records.

### Sample Data

The project uses in-memory sample data for demonstration purposes rather than a persistent production database.

## Security Awareness and Limitations

- Tool inputs are validated.
- The assistant provides read-only inventory and sales operations.
- Sample data is used instead of confidential customer information.
- The deployment is publicly accessible and does not currently require authentication.
- The project does not use a persistent database.
- The sample data is intended for demonstration and testing.
- The MCP Inspector API token is not included in the public repository.

## Candidate Contribution and AI-Use Disclosure

This assessment demonstrates the implementation, testing, and deployment of an MCP-based Business Inventory & Sales Assistant.

The project includes inventory search, product details retrieval, stock checking, low-stock identification, sales reporting, and MCP tool validation.

AI assistance was used during development for coding guidance, troubleshooting, documentation preparation, and understanding MCP concepts. The implementation and testing process should be explained and demonstrated by the candidate.

## 3–5 Minute Demo Walkthrough

The demonstration video should cover:

1. Introduction to the Business Inventory & Sales MCP Assistant.
2. Overview of the project and its technical stack.
3. MCP Inspector connection and available tools.
4. Product search using `search_products`.
5. Product details retrieval using `get_product_details`.
6. Stock checking using `check_stock`.
7. Low-stock product identification.
8. Sales and inventory summary.
9. Invalid product ID handling.
10. Cloudflare Workers deployment and live MCP endpoint.

## Deployment

### Deployment Platform

- Platform: Cloudflare Workers
- Worker Name: `learn-mcp-step-01`
- Transport: Streamable HTTP
- MCP Endpoint:

```text
https://learn-mcp-step-01.medrank-ai.workers.dev/mcp
```

### Deployment Command

```powershell
npm.cmd run deploy
```

### Deployment Verification

The deployed endpoint was verified through MCP requests.

The following were confirmed:

- Successful MCP initialization.
- Successful tools/list response.
- Inventory and sales tools were available.
- Product search returned valid results.
- Stock checking returned valid stock statuses.
- Low-stock product listing returned results.
- Sales and inventory summary returned the expected sample metrics.
- Invalid product IDs returned an appropriate error response.

## Demo Video

YouTube Demo Video: https://drive.google.com/file/d/1FsynEXHMWE1EESNEjqDBHM_xa8MD_8PV/view?usp=sharing

