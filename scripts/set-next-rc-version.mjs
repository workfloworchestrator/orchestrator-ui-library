// Sets the release candidate number based on the RC versions already published to npm.
// Runs after `changeset pre enter rc && changeset version`, which always produces `-rc.0`
// because the prerelease state is not committed back to the repository.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const PACKAGE_JSON_PATH = 'package.json';
const CHANGELOG_PATH = 'CHANGELOG.md';
const RC_TAG = 'rc';

const packageJson = JSON.parse(readFileSync(PACKAGE_JSON_PATH, 'utf8'));
const generatedVersion = packageJson.version;
const baseVersion = generatedVersion.split('-')[0];
const rcVersionPrefix = `${baseVersion}-${RC_TAG}.`;

const publishedVersions = [].concat(
  JSON.parse(
    execFileSync('npm', ['view', packageJson.name, 'versions', '--json'], {
      encoding: 'utf8',
    }),
  ),
);
const publishedRcNumbers = publishedVersions
  .filter((publishedVersion) => publishedVersion.startsWith(rcVersionPrefix))
  .map((publishedVersion) => Number(publishedVersion.slice(rcVersionPrefix.length)));
const nextRcNumber = publishedRcNumbers.length > 0 ? Math.max(...publishedRcNumbers) + 1 : 0;
const nextRcVersion = `${rcVersionPrefix}${nextRcNumber}`;

packageJson.version = nextRcVersion;
writeFileSync(PACKAGE_JSON_PATH, `${JSON.stringify(packageJson, null, 2)}\n`);

const changelog = readFileSync(CHANGELOG_PATH, 'utf8');
writeFileSync(CHANGELOG_PATH, changelog.replace(`## ${generatedVersion}\n`, `## ${nextRcVersion}\n`));

console.log(`Release candidate version: ${nextRcVersion}`);
