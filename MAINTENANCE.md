# Runtime and dependency maintenance

## Procedure

- Keep Node aligned in `mise.toml`, `.node-version`, and CI. Keep pnpm aligned in `mise.toml`, `package.json`, and CI. CI pins both versions in `.github/workflows/ci.yml`.
- Set `compatibilityDate` in `cloudflare.config.ts` to a date that the installed Workerd supports.
- GitHub Actions runs the `build` job on pull requests and pushes to `master`. It checks frozen install, unit tests, formatting, lint, build and typecheck. It does not run browser tests or deploy the Worker.
- Cloudflare Workers Builds runs separately. It publishes branch previews and deploys only `master` to [production](https://pdf.jfranciscosousa.com/). The [base deployment](https://dash.cloudflare.com/cb7a224f7b0d7d9e98e448535ec0e74a/workers/services/view/pdf-optimizer/production/builds/41b15eaa-5437-445e-afb4-8e962cc84f8d) matches the Git revision for the last typecheck update. The Worker has no database bindings or migrations.
- `pnpm build` writes Worker types to `.cloudflare/types`. Run `pnpm exec cf deploy --dry-run --no-provision` to check the deploy output without releasing it. Deploy to production only through Workers Builds.
- Test the Cloudflare preview before merging. For the repeatable local browser test, use `pnpm run test:browser <loopback URL>` against the built app. Start `pnpm exec vite preview --host 127.0.0.1 --port <port>` on an unused loopback port with a fresh persistence directory. See [Ghostscript maintenance](docs/ghostscript.md) for browser prerequisites.
- Builds can rewrite the tracked route tree. Restore the generated formatting diff after the build and before checking formatting or committing.

## Worker Previews

- Run `pnpm run preview:deploy --name <name>` to build and deploy a test Preview. Delete it with `pnpm exec wrangler preview delete --worker-name pdf-optimizer --name <name> --skip-confirmation`.
- The Cloudflare Vite plugin writes `cf` build output. Bare `npx wrangler preview` rejects that output. The script generates a Wrangler config beside the built Worker and passes it with `--config`. It does not change the production deploy path.
- The Worker serves bundled static assets. It has no resource bindings. The generated `previews` block is empty, and the script ignores the dashboard's Preview base config.
- In [Workers Builds settings](https://dash.cloudflare.com/cb7a224f7b0d7d9e98e448535ec0e74a/workers/services/view/pdf-optimizer/production/settings), enable Preview Builds and set the Preview command to `pnpm run preview:deploy`. Leave the production deploy command unchanged.

## Temporary state

### Release age

Checked on 2026-12-31. Keep the five-day `minimumReleaseAge` in `pnpm-workspace.yaml`. The `tsrs` 7.1.0 package and its platform binaries no longer need exceptions. Keep `tsrs` at 7.1.0 until 7.1.1 and its platform binaries pass the minimum age. The 7.1.1 package reaches the cutoff on 2027-01-05 at 03:16 UTC.

Keep the Ghostscript package pin exact so the package, provenance, and source notice link stay aligned. Follow the [Ghostscript update procedure](docs/ghostscript.md#update-procedure), including the browser checks.

### Transitive prereleases

Checked on 2026-12-31. No project override selects these versions. Recheck when the parent packages update:

- The Cloudflare Vite plugin and Wrangler pin `unenv` 2.0.0-rc.24. No stable 2.x release exists.
- Miniflare pins `youch` 4.1.0-beta.10. Stable 4.1.1 exists. Wait for Miniflare to change its pin.
- Babel core requires `gensync` 1.0.0-beta.2. No stable 1.x release exists.

## Audit

Checked on 2026-12-31. The full audit found four high findings in `ws` 8.23.1: [GHSA-rx28-c24h-x234](https://github.com/advisories/GHSA-rx28-c24h-x234), [GHSA-w7p6-25gg-jppr](https://github.com/advisories/GHSA-w7p6-25gg-jppr), [GHSA-8862-65x6-997w](https://github.com/advisories/GHSA-8862-65x6-997w), and [GHSA-25qv-j4h4-x525](https://github.com/advisories/GHSA-25qv-j4h4-x525). These are transitive dependencies of development and build tools. Both the Cloudflare Vite plugin and Miniflare still pin the affected patch release. The scoped overrides select `ws` 8.23.4. Remove each override when its parent no longer pins an affected version. Recheck on the next Cloudflare tool update, because the override matches only the current parent version.

The full audit reported zero findings after the update. Production-only `pnpm audit` reported zero findings before and after. GitHub Dependabot listed zero open alerts on `master`.
