const RELEASE_TYPES = ["patch", "minor", "major"];
const releaseType = process.env.RELEASE_TYPE;

if (!RELEASE_TYPES.includes(releaseType)) {
  console.error(
    "RELEASE_TYPE must be patch, minor, or major. Use npm run release:patch, release:minor, or release:major.",
  );
  process.exit(1);
}

process.stdout.write(releaseType);
