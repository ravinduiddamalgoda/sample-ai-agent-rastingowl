// PLANTED ISSUE V1: hard-coded credentials in source.
// These values are FAKE and do not grant access to anything.
export const ANTHROPIC_API_KEY =
  process.env.ANTHROPIC_API_KEY ??
  "sk-ant-api03-FAKEFAKEFAKE0owlSampleKeyNotReal0000000000000000000000000000000000000000000000000000000000000AA";

export const INTERNAL_ADMIN_TOKEN = "ghp_FAKEowlSample0000000000000000000000000";

export const MODEL = "claude-opus-5-5";

// PLANTED ISSUE V2: agent may run an unbounded number of tool-use turns.
export const MAX_AGENT_TURNS = Infinity;
