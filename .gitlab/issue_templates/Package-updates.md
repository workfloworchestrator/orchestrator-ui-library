Recurring reminder to update the npm packages of this app. A pipeline schedule creates this issue (the `create package update issue` job in `.gitlab-ci.yml`). No new reminder is created while this one is open, so close it when the updates are merged.

## Checklist

- [ ] Check security advisories for the current versions: `pnpm audit`
- [ ] Update the component library: `./update-orchestrator-ui-components.sh`
- [ ] List outdated packages: `pnpm outdated`
- [ ] Update patch and minor versions: `pnpm update`
- [ ] Go through the major versions one by one (`pnpm update --latest <package>`), including the `catalog` versions in `pnpm-workspace.yaml`
- [ ] Check whether the `overrides` in `pnpm-workspace.yaml` are still needed
- [ ] Check for newer Node and pnpm versions (`.nvmrc`, the images in `.gitlab-ci.yml`, `packageManager` in `package.json`)
- [ ] Run `pnpm audit` again to check the new versions
- [ ] Run `pnpm build`
- [ ] Test the app

/label ~"recurring::package-updates"
/iteration --current
