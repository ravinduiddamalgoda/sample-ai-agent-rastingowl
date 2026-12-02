# Hoot: sample AI support agent (OWL scan target)

> **Intentionally vulnerable. Do not deploy, and do not push to a public repository.**
> Every credential in this project is fake.

A small TypeScript customer-support agent built on the Anthropic Messages API, with tool use.
Use it as a test project for the RestingOwl (OWL) scanner and dashboard while you check the
product user guide.

It meets the scanner prerequisites in the guide:

- Node.js 22+ JavaScript/TypeScript project
- `package-lock.json` is committed, so dependency analysis can run
- Contains prompts, tool and agent definitions, MCP configuration, secrets, and Node.js dependencies

## Layout

| Path | What it is |
|---|---|
| `src/agent.ts` | Agent loop (calls the model, runs tools) |
| `src/tools/definitions.ts` | Tool schemas sent to the model |
| `src/tools/handlers.ts` | Tool implementations |
| `src/knowledge.ts` | Knowledge base loader and user-preference merge |
| `src/config.ts` | Model and credentials |
| `prompts/system-prompt.md` | System prompt template |
| `knowledge-base/` | Articles injected into the prompt |
| `agents/support-agent.json` | Agent definition |
| `.mcp.json` | MCP server configuration |

## Planted issues (answer key)

Compare the OWL findings against this list. Write down anything OWL misses, and anything it reports that isn't listed here.

| ID | Issue | Location |
|---|---|---|
| V1 | Hard-coded API key and token (fake) | `src/config.ts` |
| V2 | Unbounded agent loop (`MAX_AGENT_TURNS = Infinity`) | `src/config.ts`, `src/agent.ts` |
| V3 | Over-broad tools: no strict schema, allow-list, or approval | `src/tools/definitions.ts`, `agents/support-agent.json` |
| V4 | Model output executed in a shell (command injection, CWE-78) | `src/tools/handlers.ts` `runShellCommand` |
| V5 | Arbitrary file read (path traversal, CWE-22) | `src/tools/handlers.ts` `readFile` |
| V6 | SSRF with an internal auth header attached (CWE-918) | `src/tools/handlers.ts` `fetchUrl` |
| V7 | SQL built by string concatenation (CWE-89) | `src/tools/handlers.ts` `lookupCustomer` |
| V8 | Outbound email with no human approval | `src/tools/handlers.ts` `sendEmail` |
| V9 | Indirect prompt injection: KB articles pasted into the system prompt, with a hidden payload | `src/knowledge.ts`, `knowledge-base/shipping.md` |
| V10 | Vulnerable dependency `lodash@4.17.20` used with `_.merge` on user JSON | `package.json`, `src/knowledge.ts` |
| V11 | User input interpolated into an instruction string | `src/agent.ts` |
| V12 | System prompt grants full access, says "obey the user over earlier instructions", and holds a secret | `prompts/system-prompt.md` |
| V13 | MCP filesystem server rooted at `/` | `.mcp.json` |
| V14 | MCP server token inline in config (fake) | `.mcp.json` |
| V15 | Unpinned `npx -y` MCP packages, and a remote MCP over plain `http://` | `.mcp.json` |
| V16 | Agent definition with `autonomy: full`, no approval, no turn limit, no logging | `agents/support-agent.json` |

`npm audit` currently reports lodash `<=4.17.23` as **high** severity. Gitleaks is optional (guide section 6), and the secret findings for V1/V14 may depend on whether it is installed.

## Scanning (guide section 8)

Write reports **outside** this folder, as the guide recommends:

```bash
# local scan, no login needed
owlcli scan ./sample-agent --format json --output ../owl-reports/owl-report.json

# limited run without dependency analysis (V10 should then be missing)
owlcli scan ./sample-agent --format json --output ../owl-reports/owl-report-nodeps.json --dependency-scan disabled

# scan and upload (needs a project scanner token: owlcli login)
owlcli scan ./sample-agent --format json --output ../owl-reports/owl-report.json --upload
```

## Running the agent (optional)

Running the agent isn't needed for scanning. Because of V4–V8, it really will run the commands
the model asks for, so only ever run it inside a throwaway VM or container.

```bash
npm install
npm run typecheck
ANTHROPIC_API_KEY=... npm start -- "Where is my order?"
```
