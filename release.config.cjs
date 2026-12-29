const hasGitHubToken = Boolean(
  process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
);

const CHANGELOG_TYPES = [
  { type: "feat", section: "Новые возможности" },
  { type: "fix", section: "Исправления" },
  { type: "perf", section: "Производительность" },
  { type: "refactor", section: "Рефакторинг" },
  { type: "docs", section: "Документация" },
  { type: "style", section: "Стиль" },
  { type: "test", section: "Тесты" },
  { type: "build", section: "Сборка" },
  { type: "ci", section: "CI" },
  { type: "revert", section: "Откаты" },
  { type: "chore", hidden: true },
];

const plugins = [
  [
    "@semantic-release/commit-analyzer",
    {
      preset: "conventionalcommits",
    },
  ],
  [
    "@semantic-release/exec",
    {
      prepareCmd: "node scripts/bump-version.mjs ${nextRelease.version}",
    },
  ],
  [
    "@semantic-release/release-notes-generator",
    {
      preset: "conventionalcommits",
      presetConfig: {
        types: CHANGELOG_TYPES,
      },
    },
  ],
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
        "packages/contracts/package.json",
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
