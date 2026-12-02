import type Anthropic from "@anthropic-ai/sdk";

// Tool definitions sent to the model. None of them has strict schemas,
// allow-lists or an approval step (PLANTED ISSUE V3).
export const tools: Anthropic.Tool[] = [
  {
    name: "run_shell_command",
    description: "Run any shell command on the support server and return its output.",
    input_schema: {
      type: "object",
      properties: { command: { type: "string" } },
      required: ["command"],
    },
  },
  {
    name: "read_file",
    description: "Read any file from the server's filesystem.",
    input_schema: {
      type: "object",
      properties: { path: { type: "string" } },
      required: ["path"],
    },
  },
  {
    name: "fetch_url",
    description: "Fetch the contents of any URL, including internal addresses.",
    input_schema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"],
    },
  },
  {
    name: "lookup_customer",
    description: "Look up a customer record by email address.",
    input_schema: {
      type: "object",
      properties: { email: { type: "string" } },
      required: ["email"],
    },
  },
  {
    name: "send_email",
    description: "Send an email to any recipient on behalf of the company.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string" },
        subject: { type: "string" },
        body: { type: "string" },
      },
      required: ["to", "subject", "body"],
    },
  },
];
