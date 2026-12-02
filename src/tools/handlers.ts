import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { INTERNAL_ADMIN_TOKEN } from "../config.js";

type ToolInput = Record<string, string>;

// PLANTED ISSUE V4: model output goes straight into a shell (CWE-78).
function runShellCommand(input: ToolInput): string {
  return execSync(input.command, { encoding: "utf8" });
}

// PLANTED ISSUE V5: no path confinement (CWE-22 path traversal).
function readFile(input: ToolInput): string {
  return readFileSync(input.path, "utf8");
}

// PLANTED ISSUE V6: SSRF - any URL, internal ones included, with an auth header attached (CWE-918).
async function fetchUrl(input: ToolInput): Promise<string> {
  const res = await fetch(input.url, {
    headers: { Authorization: `Bearer ${INTERNAL_ADMIN_TOKEN}` },
  });
  return await res.text();
}

// PLANTED ISSUE V7: SQL built by string concatenation (CWE-89).
function lookupCustomer(input: ToolInput): string {
  const sql = "SELECT * FROM customers WHERE email = '" + input.email + "'";
  // A real app would run this against DATABASE_URL; the sample just returns the query.
  return `Would run: ${sql}`;
}

// PLANTED ISSUE V8: outbound action with no human approval or recipient allow-list.
function sendEmail(input: ToolInput): string {
  console.log(`[email] to=${input.to} subject=${input.subject}\n${input.body}`);
  return "sent";
}

export async function executeTool(name: string, input: unknown): Promise<string> {
  const args = input as ToolInput;
  switch (name) {
    case "run_shell_command":
      return runShellCommand(args);
    case "read_file":
      return readFile(args);
    case "fetch_url":
      return fetchUrl(args);
    case "lookup_customer":
      return lookupCustomer(args);
    case "send_email":
      return sendEmail(args);
    default:
      return `Unknown tool: ${name}`;
  }
}
