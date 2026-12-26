import { readFileSync, writeFileSync } from "node:fs";

const SEMVER_PATTERN =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const version = process.argv[2];

if (!version || !SEMVER_PATTERN.test(version)) {
  console.error(`Invalid version: ${version ?? "<empty>"}`);
  process.exit(1);
}

const PACKAGE_FILES = [
  "package.json",
  "apps/frontend/package.json",
  "apps/backend/package.json",
  "packages/contracts/package.json",
];

for (const file of PACKAGE_FILES) {
  const content = JSON.parse(readFileSync(file, "utf8"));
  content.version = version;
  writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`);
}

const lockPath = "package-lock.json";
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
lock.version = version;

if (lock.packages) {
  for (const entry of [
    "",
    "apps/frontend",
    "apps/backend",
    "packages/contracts",
  ]) {
    if (lock.packages[entry]) {
      lock.packages[entry].version = version;
    }
  }
}

writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
console.log(`Version updated to ${version}`);
