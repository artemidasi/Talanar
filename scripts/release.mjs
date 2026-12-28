import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

const RELEASE_TYPES = ["patch", "minor", "major"];
const BRANCH = "production";
const releaseType = process.argv[2];

if (!RELEASE_TYPES.includes(releaseType)) {
  console.error("Usage: npm run release:<patch|minor|major>");
  process.exit(1);
}

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    ...options,
  });

  if (result.status !== 0) {
    fail(`Command failed: ${command} ${args.join(" ")}`);
  }
};

const branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
  encoding: "utf8",
}).trim();

if (branch !== BRANCH) {
  fail(
    `Release runs only from the "${BRANCH}" branch. Current branch: "${branch}".\n` +
      `Switch to "${BRANCH}" and merge "develop" first.`,
  );
}

const status = execFileSync("git", ["status", "--porcelain"], {
  encoding: "utf8",
}).trim();

if (status) {
  fail("Working tree is not clean. Commit or stash your changes first.");
}

for (const script of ["lint", "typecheck", "test", "build"]) {
  const result = spawnSync("npm", ["run", script], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  if (result.status !== 0) {
    fail(`Command failed: npm run ${script}`);
  }
}

const semanticReleasePath = fileURLToPath(
  new URL(
    "../node_modules/semantic-release/bin/semantic-release.js",
    import.meta.url,
  ),
);

if (!existsSync(semanticReleasePath)) {
  fail("semantic-release is not installed. Run npm install first.");
}

run(process.execPath, [semanticReleasePath, "--no-ci"], {
  env: {
    ...process.env,
    RELEASE_TYPE: releaseType,
  },
});

run("git", ["fetch", "origin"]);
run("git", ["switch", "develop"]);

const fastForward = spawnSync("git", ["merge", "--ff-only", "production"], {
  stdio: "inherit",
});

if (fastForward.status !== 0) {
  run("git", ["merge", "production", "--no-edit"]);
}

run("git", ["push", "origin", "develop"]);
console.log("Release complete. develop is synced with production.");
