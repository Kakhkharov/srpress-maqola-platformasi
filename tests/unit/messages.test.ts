import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ru from "../../messages/ru.json";
import uz from "../../messages/uz.json";
import { footerColumns, mobileMenuLinks, ribbonLinks, routes } from "@/config/navigation";

function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("messages", () => {
  it("uz, en and ru have exactly the same keys", () => {
    const base = keys(uz).sort();
    expect(keys(en).sort()).toEqual(base);
    expect(keys(ru).sort()).toEqual(base);
  });

  it("no message is empty", () => {
    for (const messages of [uz, en, ru]) {
      const flat = JSON.stringify(messages);
      expect(flat).not.toMatch(/:""/);
    }
  });

  it("every route has a navigation label", () => {
    for (const key of Object.keys(routes)) {
      expect(uz.Navigation).toHaveProperty(key);
    }
  });
});

describe("navigation", () => {
  it("paths are unique and locale-free", () => {
    const paths = Object.values(routes);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) {
      expect(path).toMatch(/^\//);
      expect(path).not.toMatch(/^\/(uz|en|ru)(\/|$)/);
    }
  });

  it("menus only use known routes", () => {
    const known = new Set<string>(Object.values(routes));
    const used = [
      ...mobileMenuLinks,
      ...ribbonLinks,
      ...footerColumns.flatMap((column) => column.links),
    ];
    for (const link of used) expect(known.has(link.href)).toBe(true);
  });
});
