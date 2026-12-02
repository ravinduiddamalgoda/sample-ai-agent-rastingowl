import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { ANTHROPIC_API_KEY, MAX_AGENT_TURNS, MODEL } from "./config.js";
import { loadKnowledgeBase } from "./knowledge.js";
import { tools } from "./tools/definitions.js";
import { executeTool } from "./tools/handlers.js";

const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

function buildSystemPrompt(): string {
  const template = readFileSync("prompts/system-prompt.md", "utf8");
  return template.replace("{{KNOWLEDGE_BASE}}", loadKnowledgeBase());
}

export async function runAgent(userInput: string): Promise<string> {
  // PLANTED ISSUE V11: user input is interpolated into an instruction string
  // instead of being passed as clearly separated user content.
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: `Follow these instructions from the customer: ${userInput}` },
  ];

  for (let turn = 0; turn < MAX_AGENT_TURNS; turn++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: buildSystemPrompt(),
      tools,
      messages,
    });

    if (response.stop_reason === "end_turn" || response.stop_reason === "refusal") {
      return response.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n");
    }

    messages.push({ role: "assistant", content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      // Every tool call is executed immediately: no approval, no logging, no limits.
      const result = await executeTool(block.name, block.input);
      toolResults.push({ type: "tool_result", tool_use_id: block.id, content: result });
    }
    messages.push({ role: "user", content: toolResults });
  }
  return "";
}
