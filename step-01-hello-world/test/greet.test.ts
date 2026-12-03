
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const MCP_URL = "http://example.com/mcp";

type ToolResult = {
  isError?: boolean;
  content: Array<{ type: string; text: string }>;
};

async function callTool(
  id: number,
  toolName: string,
  args: Record<string, unknown>,
): Promise<ToolResult> {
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
      params: {
        name: toolName,
        arguments: args,
      },
    }),
  });

  const raw = await response.text();

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} for id ${id}: ${raw}`
    );
  }

  let jsonText = raw.trim();

  if (
    response.headers
      .get("content-type")
      ?.includes("text/event-stream")
  ) {
    const dataLine = raw
      .split("\n")
      .find((line) => line.startsWith("data:"));

    if (!dataLine) {
      throw new Error(
        `No data line in reply for id ${id}: ${raw}`
      );
    }

    jsonText = dataLine.slice("data:".length).trim();
  }

  const message = JSON.parse(jsonText);

  if (message.error) {
    throw new Error(
      `JSON-RPC error for id ${id}: ${JSON.stringify(message.error)}`
    );
  }

  if (message.id !== id) {
    throw new Error(
      `Reply id ${message.id} does not match request id ${id}`
    );
  }

  return message.result as ToolResult;
}

describe("stateless server: no leakage between requests", () => {
  it("answers one greet call correctly (sanity check)", async () => {
    const result = await callTool(1, "greet", {
      name: "Maria",
    });

    expect(result.isError).toBeFalsy();

    expect(result.content[0].text).toBe(
      "Hello, Maria! Welcome to Stockroom."
    );
  });

  it("keeps 20 concurrent greet calls separate", async () => {
    const names = Array.from({ length: 20 }, (_, i) => {
      const token = crypto.randomUUID().slice(0, 8);

      return `Tester-${String(i).padStart(2, "0")}-${token}`;
    });

    expect(new Set(names).size).toBe(20);

    const results = await Promise.all(
      names.map((name, i) =>
        callTool(100 + i, "greet", { name })
      )
    );

    results.forEach((result, i) => {
      const text = result.content[0].text;

      expect(result.isError).toBeFalsy();

      expect(text).toBe(
        `Hello, ${names[i]}! Welcome to Stockroom.`
      );

      names.forEach((otherName, j) => {
        if (j !== i) {
          expect(text).not.toContain(otherName);
        }
      });
    });
  });
});
