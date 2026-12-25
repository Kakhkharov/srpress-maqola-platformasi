import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { allTokens } from "@/config/design-tokens";

const root = resolve(__dirname, "../..");

/** Extracts `--name: value;` pairs, ignoring comments. */
function parseCustomProperties(css: string): Map<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const result = new Map<string, string>();
  for (const match of withoutComments.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    result.set(match[1]!, match[2]!.replace(/\s+/g, " ").trim());
  }
  return result;
}

const tokensCss = readFileSync(resolve(root, "src/styles/tokens.css"), "utf8");
const designDoc = readFileSync(resolve(root, "docs/DESIGN_SYSTEM.md"), "utf8");
const docBlock = designDoc.match(/```css\n([\s\S]*?)```/)?.[1] ?? "";

describe("design tokens", () => {
  const fromCss = parseCustomProperties(tokensCss);
  const fromDoc = parseCustomProperties(docBlock);

  it("docs/DESIGN_SYSTEM.md contains the token block", () => {
    expect(fromDoc.size).toBeGreaterThan(0);
  });

  it("tokens.css matches docs/DESIGN_SYSTEM.md exactly", () => {
    expect(Object.fromEntries(fromCss)).toEqual(Object.fromEntries(fromDoc));
  });

  it("the token page lists every token from tokens.css", () => {
    expect([...allTokens].sort()).toEqual([...fromCss.keys()].sort());
  });
});
