/* eslint-disable @typescript-eslint/no-var-requires */
"use strict";

const fs = require("fs");
const path = require("path");

const version = process.argv[2];
if (!version) {
  console.error("Usage: node scripts/sync-versions.js <version>");
  process.exit(1);
}

const rootDir = path.resolve(__dirname, "..");

function updateJson(relPath, updater) {
  const fullPath = path.join(rootDir, relPath);
  const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  updater(data);
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

updateJson("lerna.json", (data) => {
  data.version = version;
});

updateJson("runtime/typescript/package.json", (data) => {
  data.version = version;
  if (data.devDependencies && data.devDependencies["@designliquido/antlr4ts-cli"]) {
    data.devDependencies["@designliquido/antlr4ts-cli"] = `^${version}`;
  }
});

updateJson("tool/typescript/package.json", (data) => {
  data.version = version;
});

updateJson("test/package.json", (data) => {
  data.version = version;
  if (data.devDependencies && data.devDependencies["@designliquido/antlr4ts-cli"]) {
    data.devDependencies["@designliquido/antlr4ts-cli"] = version;
  }
  if (data.dependencies && data.dependencies["@designliquido/antlr4ts"]) {
    data.dependencies["@designliquido/antlr4ts"] = version;
  }
});

updateJson("benchmark/package.json", (data) => {
  data.version = version;
  if (data.devDependencies && data.devDependencies["@designliquido/antlr4ts-cli"]) {
    data.devDependencies["@designliquido/antlr4ts-cli"] = version;
  }
  if (data.dependencies && data.dependencies["@designliquido/antlr4ts"]) {
    data.dependencies["@designliquido/antlr4ts"] = version;
  }
});
