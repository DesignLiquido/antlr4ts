module.exports = {
  testEnvironment: "node",
  moduleNameMapper: {
    "^antlr4ts$": "<rootDir>/runtime/typescript/dist/index.js",
    "^mocha$": "<rootDir>/test/jest-mocha-shim.js",
  },
  testMatch: ["<rootDir>/test/dist/**/Test*.js"],
  testPathIgnorePatterns: [
    "[\\\\/]node_modules[\\\\/]",
    "[\\\\/]gen[\\\\/]",
    "(Lexer|Parser|Listener|Visitor)\\.js$",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],
  collectCoverageFrom: [
    "runtime/typescript/dist/**/*.js",
    "!runtime/typescript/dist/**/*.d.ts",
  ],
};
