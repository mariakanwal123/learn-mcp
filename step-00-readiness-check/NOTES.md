
# Step 00: Readiness Check

## Development Environment

- Windows: Windows 11
- Editor: Visual Studio Code
- Node.js: v26.14.0
- npm: 11.21.3
- Git: 2.56.1.windows.2
- Wrangler: 4.170.0
- GitHub Desktop: Installed
- AI Assistant: Claude Free and ChatGPT

## Repository

https://github.com/mariakanwal123/learn-mcp

## Readiness Results

| Check | Passed? | What I read |
|---|---|---|
| Git and GitHub | Partial | Forking and cloning completed. Commit, tag and push pending. |
| Terminal | Partial | Commands and environment variable tests completed. Node LTS compatibility pending. |
| Reading TypeScript | Pending | To be completed. |
| HTTP, JSON and APIs | Partial | Successful API request and JSON response verified. |
| SQL basics | Pending | To be completed. |
| Keeping secrets safe | Pending | To be completed. |
| Working with Claude | Partial | Claude Free project created. HR advised using Claude Free. Commands executed manually in VS Code. |

## API Test Results

- HTTP Status: 200 OK
- Content-Type: application/json; charset=utf-8
- Default Branch: main

## Environment Variable Test

- Variable: STOCKROOM_ENV
- Original terminal output: dev
- New terminal output: Empty
- Reason: The variable was limited to the original PowerShell session.

## Known Limitations

- Claude Code is unavailable on my free plan.
- Node.js v26.14.0 is installed instead of the requested Node 24 LTS. Compatibility is not yet verified.

## Reflection

To be completed after the remaining readiness tests.

## TypeScript Learning

- The int() validator accepts whole numbers only.
- A quantity of 2.5 fails validation before an API request.
- await fetch() waits for the API response.
- HTTP 404 means the requested resource was not found.

## SQL Learning

- SELECT retrieves data.
- JOIN connects database tables.
- WHERE filters records.
- SUM adds numerical values.
- GROUP BY groups records.
- Karachi Foods: 300 + 200 = 500.
- Lahore Traders is excluded because its order is below 100.
- A primary key uniquely identifies a record.
- A foreign key connects records between tables.

## Security Verification

- Inspected the .gitignore file.
- Verified that Git ignores .dev.vars and .env.
- Verified that .dev.vars.example is not ignored.
- Local database credentials belong in .dev.vars.
- Production secrets are configured using:
  wrangler secret put NEON_URL
- Exposed API keys must be revoked and replaced immediately.

## Learning Status

I completed the practical terminal, HTTP and Git security tests.
I reviewed TypeScript and SQL concepts with AI-assisted guidance.
I am continuing to develop my independent coding skills.
