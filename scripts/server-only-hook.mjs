/**
 * Lets command-line scripts import server modules: "server-only" (which throws outside the
 * Next.js server) resolves to an empty module. Used as `node --import ./scripts/server-only-hook.mjs`.
 */
import { registerHooks } from "node:module";

const stub = new URL("./server-only-stub.cjs", import.meta.url).href;

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") {
      return { url: stub, format: "commonjs", shortCircuit: true };
    }
    return next(specifier, context);
  },
});
