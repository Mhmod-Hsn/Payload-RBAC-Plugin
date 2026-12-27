# Payload v4 release plan

## 2.0.0-beta.1

Target Payload 4.0.0-beta.15. Keep plugin 1.1.0 on npm latest for v3 projects. Test the beta on a staging copy of an existing installation using the README migration steps.

1. Use Node 24.22.3 or 26.13.1+ and pnpm 10.34.10. Run `pnpm install --frozen-lockfile`, `pnpm test:int --run`, `pnpm test:package`, `pnpm exec tsc -p dev` and `pnpm lint`. The dev app loads dist, so restart it after source changes.
2. Run `pnpm test:e2e` with Chromium installed and DATABASE_URL pointing to a disposable local MongoDB. The dev app seeds a test account.
3. Review `npm pack --dry-run`, then run `npm publish --dry-run --tag beta`. Confirm package contents, version and peer requirements.
4. After approval and green CI, date the changelog, tag v2.0.0-beta.1, publish the reviewed tarball with `npm publish payload-rbac-plugin-2.0.0-beta.1.tgz --tag beta` and mark the GitHub release as a prerelease. Verify both npm tags.

## Before 2.0.0 stable

- Retest against stable Payload v4 and set peer ranges from the tested minimum. Remove the beta publish tag and update installation instructions.
- Verify row-level filters with signed-in users, role revocation after session refresh, custom slugs and restricted bulk generation on MongoDB and SQL.
- Review public collection access defaults and role assignment restrictions before promoting the major release.
- For rollback, restore the v3 app lockfile, plugin 1.x and the matching database backup together. Leave latest on the last known good version until checks pass.
