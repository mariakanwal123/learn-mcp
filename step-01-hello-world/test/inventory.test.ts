import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const MCP_URL = "http://example.com/mcp";

type ToolResult = {
  isError?: boolean;
  content: Array<{ type: string; text: string }>;
};

async function callTool(id: number, toolName: string, args: Record<string, unknown>): Promise<ToolResult> {
  const response = await exports.default.fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-11-25",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: { name: toolName, arguments: args },
    }),
  });

  const raw = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${raw}`);

  let jsonText = raw.trim();
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const dataLine = raw.split("\n").find((line) => line.startsWith("data:"));
    if (!dataLine) throw new Error(`No data line in reply: ${raw}`);
    jsonText = dataLine.slice("data:".length).trim();
  }

  const message = JSON.parse(jsonText);
  if (message.error) throw new Error(`JSON-RPC error: ${JSON.stringify(message.error)}`);
  return message.result as ToolResult;
}

function resultJson(result: ToolResult): any {
  return JSON.parse(result.content[0].text);
}

describe("inventory and sales MCP tools", () => {
  it("searches products by name and category", async () => {
    const result = await callTool(201, "search_products", { query: "tea", category: "Grocery" });
    expect(result.isError).toBeFalsy();
    const parsed = resultJson(result);
    expect(parsed.count).toBe(1);
    expect(parsed.products[0].productId).toBe("P-1002");
  });

  it("checks low stock and out-of-stock status", async () => {
    const low = await callTool(202, "check_stock", { productId: "P-1002" });
    expect(resultJson(low).status).toBe("low-stock");

    const empty = await callTool(203, "check_stock", { productId: "P-1008" });
    expect(resultJson(empty).status).toBe("out-of-stock");
    expect(resultJson(empty).stockQuantity).toBe(0);
  });

  it("returns products needing replenishment", async () => {
    const result = await callTool(204, "get_low_stock_products", {});
    const parsed = resultJson(result);
    expect(parsed.count).toBeGreaterThan(0);
    expect(parsed.products.some((p: any) => p.productId === "P-1008")).toBe(true);
  });

  it("generates sales and inventory totals", async () => {
    const result = await callTool(205, "sales_inventory_summary", {});
    const parsed = resultJson(result);
    expect(parsed.productCount).toBe(8);
    expect(parsed.totalStockUnits).toBe(131);
    expect(parsed.salesOrderCount).toBe(6);
    expect(parsed.unitsSold).toBe(17);
    expect(parsed.salesRevenue).toBe(115.22);
    expect(parsed.currency).toBe("USD");
  });

  it("returns a clear recoverable error for an unknown product", async () => {
    const result = await callTool(206, "get_product_details", { productId: "NO-SUCH-ID" });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("was not found");
  });
});
