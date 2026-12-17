import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

// ---------- Input rules (Zod schemas) ----------
// Business purpose: the AI model fills in these inputs, so we never trust them.

const GreetInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, "name must not be empty")
    .max(100, "name must be 100 characters or fewer")
    .describe("The name of the person to greet, for example 'Ayesha'."),
});

const GetTimeInput = z.object({
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(64, "timezone must be 64 characters or fewer")
    .optional()
    .describe(
      "Optional IANA timezone name, for example 'Asia/Karachi' or 'America/New_York'. Defaults to UTC.",
    ),
});

// Returns true only if the runtime recognises the timezone name.
function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

// ---------- The server factory ----------
// Called once for EVERY request. A new McpServer is built each time, so
// nothing about one request can leak into another. No request data is
// kept in module scope.

function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "1.0.0",
  });

  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Returns a friendly greeting for the given name. Use when the user asks to greet or say hello to someone.",
      inputSchema: GreetInput,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ name }) => {
      return {
        content: [
          { type: "text", text: `Hello, ${name}! Welcome to Stockroom.` },
        ],
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Returns the current date and time. Optionally takes an IANA timezone such as 'Asia/Karachi'. Defaults to UTC.",
      inputSchema: GetTimeInput,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false, // the answer changes every second
        openWorldHint: false,
      },
    },
    async ({ timezone }) => {
      const zone = timezone ?? "UTC";

      if (!isValidTimeZone(zone)) {
        // A recoverable error: tells the model what went wrong and how to fix it.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `'${zone}' is not a valid IANA timezone. Try a name like 'Asia/Karachi', 'Europe/London' or 'UTC'.`,
            },
          ],
        };
      }

      const now = new Date();
      const local = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);

      return {
        content: [
          {
            type: "text",
            text: `Current time in ${zone}: ${local} (UTC: ${now.toISOString()})`,
          },
        ],
      };
    },
  );


  // ---------- Retail inventory and sales sample data ----------
  // This assessment uses an in-memory, read-only sample dataset. In production,
  // replace it with a database (for example Cloudflare D1) and protect access.
  const products = [
    { productId: "P-1001", sku: "SKU-1001", name: "Arabica Coffee Beans", category: "Grocery", price: 12.5, stockQuantity: 24, reorderLevel: 8 },
    { productId: "P-1002", sku: "SKU-1002", name: "Green Tea", category: "Grocery", price: 7.99, stockQuantity: 5, reorderLevel: 10 },
    { productId: "P-1003", sku: "SKU-1003", name: "Ceramic Mug", category: "Kitchen", price: 9.5, stockQuantity: 18, reorderLevel: 6 },
    { productId: "P-1004", sku: "SKU-1004", name: "Reusable Water Bottle", category: "Kitchen", price: 15.0, stockQuantity: 3, reorderLevel: 7 },
    { productId: "P-1005", sku: "SKU-1005", name: "Notebook", category: "Stationery", price: 4.25, stockQuantity: 42, reorderLevel: 12 },
    { productId: "P-1006", sku: "SKU-1006", name: "Blue Ballpoint Pens (Pack)", category: "Stationery", price: 3.5, stockQuantity: 9, reorderLevel: 10 },
    { productId: "P-1007", sku: "SKU-1007", name: "Dark Chocolate Bar", category: "Grocery", price: 2.75, stockQuantity: 30, reorderLevel: 10 },
    { productId: "P-1008", sku: "SKU-1008", name: "Desk Organizer", category: "Office", price: 11.0, stockQuantity: 0, reorderLevel: 5 },
  ];

  const sales = [
    { orderId: "S-5001", productId: "P-1001", quantity: 2, unitPrice: 12.5, soldAt: "2026-12-01" },
    { orderId: "S-5002", productId: "P-1002", quantity: 3, unitPrice: 7.99, soldAt: "2026-12-02" },
    { orderId: "S-5003", productId: "P-1004", quantity: 1, unitPrice: 15.0, soldAt: "2026-12-04" },
    { orderId: "S-5004", productId: "P-1005", quantity: 5, unitPrice: 4.25, soldAt: "2026-12-06" },
    { orderId: "S-5005", productId: "P-1007", quantity: 4, unitPrice: 2.75, soldAt: "2026-12-08" },
    { orderId: "S-5006", productId: "P-1003", quantity: 2, unitPrice: 9.5, soldAt: "2026-12-10" },
  ];

  const ProductSearchInput = z.object({
    query: z.string().trim().min(1).max(100).optional()
      .describe("Optional case-insensitive search phrase for product name or SKU."),
    category: z.string().trim().min(1).max(50).optional()
      .describe("Optional category filter, such as Grocery or Stationery."),
  });

  const ProductIdInput = z.object({
    productId: z.string().trim().min(1).max(30)
      .describe("Product ID, for example P-1001."),
  });

  const LowStockInput = z.object({
    threshold: z.number().int().min(0).max(100000).optional()
      .describe("Optional stock threshold. If supplied, products at or below this quantity are returned. Otherwise each product's reorder level is used."),
  });

  server.registerTool(
    "search_products",
    {
      title: "Search inventory products",
      description: "Search retail inventory by product name, SKU, and/or category. Returns matching product IDs, names, categories, prices, quantities, and reorder levels. If no filters are supplied, returns all sample products.",
      inputSchema: ProductSearchInput,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ query, category }) => {
      const q = query?.toLocaleLowerCase();
      const c = category?.toLocaleLowerCase();
      const matches = products.filter((product) =>
        (!q || product.name.toLocaleLowerCase().includes(q) || product.sku.toLocaleLowerCase().includes(q)) &&
        (!c || product.category.toLocaleLowerCase() === c)
      );
      return { content: [{ type: "text", text: JSON.stringify({ count: matches.length, products: matches }, null, 2) }] };
    },
  );

  server.registerTool(
    "get_product_details",
    {
      title: "Get product details",
      description: "Get full inventory details for a product using its productId. Use search_products first if the user only knows its name.",
      inputSchema: ProductIdInput,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ productId }) => {
      const product = products.find((item) => item.productId.toLowerCase() === productId.toLowerCase() || item.sku.toLowerCase() === productId.toLowerCase());
      if (!product) {
        return { isError: true, content: [{ type: "text", text: `Product '${productId}' was not found. Check the ID or use search_products.` }] };
      }
      return { content: [{ type: "text", text: JSON.stringify(product, null, 2) }] };
    },
  );

  server.registerTool(
    "check_stock",
    {
      title: "Check product stock",
      description: "Check the available quantity and stock status for a product by productId. Returns out-of-stock, low-stock, or in-stock status.",
      inputSchema: ProductIdInput,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ productId }) => {
      const product = products.find((item) => item.productId.toLowerCase() === productId.toLowerCase() || item.sku.toLowerCase() === productId.toLowerCase());
      if (!product) {
        return { isError: true, content: [{ type: "text", text: `Product '${productId}' was not found. Check the ID or use search_products.` }] };
      }
      const status = product.stockQuantity === 0 ? "out-of-stock" : product.stockQuantity <= product.reorderLevel ? "low-stock" : "in-stock";
      return { content: [{ type: "text", text: JSON.stringify({ productId: product.productId, name: product.name, stockQuantity: product.stockQuantity, reorderLevel: product.reorderLevel, status }, null, 2) }] };
    },
  );

  server.registerTool(
    "get_low_stock_products",
    {
      title: "List low-stock products",
      description: "Identify products at or below their configured reorder level. An optional threshold applies one shared quantity threshold to all products.",
      inputSchema: LowStockInput,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ threshold }) => {
      const lowStock = products.filter((product) => product.stockQuantity <= (threshold ?? product.reorderLevel));
      return { content: [{ type: "text", text: JSON.stringify({ count: lowStock.length, threshold: threshold ?? "per-product reorder level", products: lowStock }, null, 2) }] };
    },
  );

  server.registerTool(
    "sales_inventory_summary",
    {
      title: "Generate sales and inventory summary",
      description: "Generate a high-level summary of sample sales and current inventory, including product count, units in stock, inventory retail value, low-stock count, sales order count, units sold, and sales revenue.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async () => {
      const totalStockUnits = products.reduce((sum, product) => sum + product.stockQuantity, 0);
      const inventoryRetailValue = products.reduce((sum, product) => sum + product.stockQuantity * product.price, 0);
      const lowStockCount = products.filter((product) => product.stockQuantity <= product.reorderLevel).length;
      const unitsSold = sales.reduce((sum, sale) => sum + sale.quantity, 0);
      const salesRevenue = sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0);
      const summary = {
        productCount: products.length,
        totalStockUnits,
        inventoryRetailValue: Number(inventoryRetailValue.toFixed(2)),
        lowStockCount,
        salesOrderCount: sales.length,
        unitsSold,
        salesRevenue: Number(salesRevenue.toFixed(2)),
        currency: "USD",
        dataNote: "Illustrative sample data; not connected to a live business database.",
      };
      return { content: [{ type: "text", text: JSON.stringify(summary, null, 2) }] };
    },
  );

  return server;
}

// ---------- The handler (created once, holds no request data) ----------

const handler = createMcpHandler(createServer);

// Do NOT write `export default createMcpHandler(...)`: Wrangler would treat
// a function default export as a different kind of class.
export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return handler(request, env, ctx);
  },
};