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