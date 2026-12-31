// Lets the tests import the app's own modules: "@/" paths and no extensions.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    // Installed packages find their own files.
    if (context.parentURL?.includes("/node_modules/")) return next(specifier, context);
    const url = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), root)
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:")
        ? new URL(specifier, context.parentURL)
        : null;
    const found = url && ["", ".ts", "/index.ts"].map((end) => url.href + end).find((href) => /\.\w+$/.test(href) && existsSync(fileURLToPath(href)));
    return next(found ?? specifier, context);
  },
});
