/* eslint-disable @typescript-eslint/no-var-requires */
"use strict";

const fs = require("fs");
const path = require("path");

const distEsmDir = path.resolve(__dirname, "..", "dist-esm");

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.name.endsWith(".js") || entry.name.endsWith(".d.ts")) {
      files.push(fullPath);
    }
  }
  return files;
}

function resolveRelativeSpecifier(fileDir, specifier) {
  if (/\.(?:js|mjs|cjs|json)$/.test(specifier)) {
    return specifier;
  }
  const targetPath = path.resolve(fileDir, specifier);
  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    return `${specifier.replace(/\/$/, "")}/index.js`;
  }
  return `${specifier}.js`;
}

function rewriteSpecifiers(content, fileDir) {
  return content
    .replace(
      /(\b(?:from|import)\s+["'])(\.\.?\/[^"']+)(["'])/g,
      (_, prefix, spec, suffix) => `${prefix}${resolveRelativeSpecifier(fileDir, spec)}${suffix}`
    )
    .replace(
      /(\bimport\s*\(\s*["'])(\.\.?\/[^"']+)(["']\s*\))/g,
      (_, prefix, spec, suffix) => `${prefix}${resolveRelativeSpecifier(fileDir, spec)}${suffix}`
    );
}

for (const filePath of walk(distEsmDir)) {
  const original = fs.readFileSync(filePath, "utf8");
  const updated = rewriteSpecifiers(original, path.dirname(filePath));
  if (updated !== original) {
    fs.writeFileSync(filePath, updated, "utf8");
  }
}

fs.writeFileSync(
  path.join(distEsmDir, "package.json"),
  JSON.stringify({ type: "module" }, null, 2) + "\n",
  "utf8"
);
