import { readFileSync, readdirSync } from "node:fs";
import _ from "lodash";

// PLANTED ISSUE V9: untrusted, user-editable knowledge-base articles are pasted
// verbatim into the system prompt (indirect prompt injection).
export function loadKnowledgeBase(dir = "knowledge-base"): string {
  return readdirSync(dir)
    .map((file) => readFileSync(`${dir}/${file}`, "utf8"))
    .join("\n\n---\n\n");
}

// PLANTED ISSUE V10: deep-merging user-supplied JSON with a vulnerable lodash
// version (prototype pollution, see lodash 4.17.20 advisories).
export function applyUserPreferences(defaults: object, userJson: string): object {
  return _.merge({}, defaults, JSON.parse(userJson));
}
