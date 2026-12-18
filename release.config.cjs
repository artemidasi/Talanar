const hasGitHubToken = Boolean(
  process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
);

const plugins = [
  [
    "@semantic-release/exec",
    {
      analyzeCommitsCmd: "node scripts/semantic-release/release-type.mjs",
      prepareCmd: "node scripts/bump-version.mjs ${nextRelease.version}",
    },
  ],
  "@semantic-release/release-notes-generator",
  [
    "@semantic-release/changelog",
    {
      changelogFile: "CHANGELOG.md",
    },
  ],
  [
    "@semantic-release/git",
    {
      assets: [
        "package.json",
        "package-lock.json",
        "apps/frontend/package.json",
        "apps/backend/package.json",
        "CHANGELOG.md",
      ],
      message:
        "chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}",
    },
  ],
];

if (hasGitHubToken) {
  plugins.push("@semantic-release/github");
}

module.exports = {
  branches: ["production"],
  plugins,
};
