
https://learn-mcp-step-01.medrank-ai.workers.dev/mcp

# Step 01 - Hello World MCP Server

## Implementation

- Built a stateless remote MCP server using TypeScript.
- Deployed the server to Cloudflare Workers.
- Implemented greet and get_time tools.
- Used Zod for input validation.
- Created a fresh MCP server for each request.
- Connected the remote server to Claude and ChatGPT.

## Technology Stack

- Node.js: 26.14.0
- TypeScript: 7.0.2
- Wrangler: 4.170.0
- Agents SDK: 0.34.1
- MCP Server SDK: 2.4.0
- Zod: 4.6.7
- Vitest: 5.1.2
- Cloudflare Vitest Plugin: 1.10.2

## Testing Results

| Test | Result |
|---|---|
| TypeScript validation | Passed |
| Local MCP connection | Passed |
| Greet tool | Passed |
| Valid timezone | Passed |
| Default UTC timezone | Passed |
| Invalid timezone | Passed |
| Empty timezone validation | Passed |
| Empty name validation | Passed |
| Single automated greet test | Passed |
| 20 concurrent greet requests | Passed |
| Cloudflare deployment | Passed |
| Remote MCP connection | Passed |
| Claude integration | Passed |
| ChatGPT integration | Passed |

## Challenges and Resolutions

### Automated Test Timeout

The initial automated greeting test exceeded the
default 5000ms timeout.

I increased the Vitest timeout to 30000ms without
changing the server implementation or test assertions.

Both automated tests subsequently passed.

### Dependency Security

The initial npm audit reported four high-severity
findings associated with ws version 8.21.0 through
development dependencies.

I added an npm override for ws version 8.23.1
instead of using npm audit fix --force, which
proposed a breaking dependency change.

After the update:

- npm audit: 0 vulnerabilities.
- npm audit --omit=dev: 0 vulnerabilities.
- TypeScript validation: Passed.
- Automated tests: Passed.
- Local Worker startup: Passed.
- Deployment dry run: Passed.

## Security Considerations

- Input validation is implemented using Zod.
- A fresh MCP server is created for each request.
- No cross-request leakage was detected in the
  20 concurrent greeting requests.
- No application secrets are required for this step.
- The public MCP endpoint is unauthenticated.
- No confidential customer data is processed.
- Zero npm audit findings do not guarantee
  complete application security.

## Deployment

- Platform: Cloudflare Workers
- Worker: learn-mcp-step-01
- Transport: Streamable HTTP
- Tested MCP protocol: 2025-11-25
- Worker startup time: 65 ms
- Compressed deployment size: 213.35 KiB

## Evidence

- ## Evidence

- ## Evidence

- claude.png
- chatgpt.png
- chatgpt.png1.png
- chatgpt.png2.png

## How to Run, Test and Deploy

### Install dependencies

npm.cmd ci

### Run locally

npm.cmd run dev

Local MCP endpoint:
http://127.0.0.1:8787/mcp

### TypeScript validation

npm.cmd run typecheck

### Run automated tests

npm.cmd test

### Security checks

npm.cmd audit
npm.cmd audit --omit=dev

### Deploy to Cloudflare

npx.cmd wrangler login
npm.cmd run deploy

### Live MCP endpoint

https://learn-mcp-step-01.medrank-ai.workers.dev/mcp

### Test with MCP Inspector

npx.cmd @modelcontextprotocol/inspector

Select Streamable HTTP, enter the MCP endpoint,
connect and execute greet and get_time.

## Protocol and Environment Limitations

The Inspector tests used MCP protocol 2025-11-25.
Full compliance with the newer 2026-07-28 protocol
has not been independently verified.

Node.js 26.14.0 was used instead of Node 24 LTS.
All implementation tests passed in this environment.

Claude Free and ChatGPT provided AI-assisted guidance.
Commands and file changes were performed manually
in VS Code.

## Business Value

This implementation demonstrates how one remote
MCP server can provide reusable tools to multiple
AI platforms without maintaining separate backend
implementations for each platform.

## Personal Reflection

What I learned: I learned how to build, test,
secure and deploy a remote MCP server and connect
it to Claude and ChatGPT.

What was difficult: Dependency vulnerabilities
and automated test timeouts were challenging.
I resolved them through dependency analysis,
configuration changes and repeated testing.

What I will do next: I will continue with Step 02
and improve my understanding of MCP development
and TypeScript.
