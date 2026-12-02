import { runAgent } from "./agent.js";

const question = process.argv.slice(2).join(" ") || "Where is my order #1234?";
console.log(await runAgent(question));
