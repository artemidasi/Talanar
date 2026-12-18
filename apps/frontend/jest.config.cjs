/** @type {import('jest').Config} */
module.exports = {
  rootDir: __dirname,
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/jest/setup.cjs"],
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.ts?(x)"],
  extensionsToTreatAsEsm: [".ts", ".tsx"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      { useESM: true, tsconfig: "<rootDir>/tsconfig.json" },
    ],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "\\.(css|less|sass|scss)$": "<rootDir>/jest/styleMock.cjs",
  },
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json"],
};
