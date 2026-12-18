# Runtime and dependency maintenance

## Procedure

- Keep Node aligned in `mise.toml`, `.node-version`, and CI. The CI Node version is hard-coded in `.github/workflows/ci.yml`. Keep pnpm aligned in `mise.toml`, `package.json`, and CI.
- Set `compatibilityDate` in `cloudflare.config.ts` to a date that the installed Workerd supports.
- GitHub Actions runs the `build` job on pull requests and pushes to `master`. It checks frozen install, unit tests, formatting, lint, build and typecheck. It does not run browser tests or deploy the Worker.
- Cloudflare Workers Builds runs separately. The [previous maintenance PR build](https://dash.cloudflare.com/cb7a224f7b0d7d9e98e448535ec0e74a/workers/services/view/pdf-optimizer/production/builds/f3c8c0dc-5f01-4706-b6a2-db53730b168e) published a branch preview. A merge to `master` is expected to trigger the production rollout. The Worker has no database bindings or migrations.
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

Checked on 2026-12-18. Keep the five-day `minimumReleaseAge` in `pnpm-workspace.yaml`. These latest stable releases are younger than five days. Recheck them after they pass the cutoff.

| Package                     | Selected | Latest stable |
| --------------------------- | -------- | ------------- |
| `@base-ui/react`            | 1.9.0    | 1.10.0        |
| `@cloudflare/vite-plugin`   | 2.0.3    | 2.2.0         |
| `@oxlint/plugins`, `oxlint` | 1.97.0   | 1.98.0        |
| `@types/react`              | 19.3.3   | 19.3.4        |
| `cf`                        | 1.1.0    | 1.2.0         |
| `lucide-react`              | 1.91.0   | 1.94.0        |
| `oxfmt`                     | 0.82.0   | 0.83.0        |
| `oxlint-tailwindcss`        | 1.17.3   | 1.17.4        |
| `react-dropzone`            | 20.2.2   | 20.2.3        |
| `tw-animate-css`            | 1.4.0    | 1.5.0         |
| `typescript`                | 7.0.2    | 7.1.2         |
| `vite`                      | 8.4.2    | 8.4.4         |

### Ghostscript pin

Checked on 2026-12-18. `@wasm-zoo/ghostscript` 0.7.2 contains Ghostscript 10.08.0. Version 0.7.3 contains [Ghostscript 10.08.1](https://github.com/ArtifexSoftware/ghostpdl-downloads/releases/tag/gs10081). It reaches the five-day release age on 2026-12-18 at 16:50:19 UTC. Update it after that time. Keep the exact package pin, provenance, and source notices aligned. Follow the [Ghostscript update procedure](docs/ghostscript.md#update-procedure), including the browser checks.

### Transitive prereleases

Checked on 2026-12-18. No project override selects these versions. Recheck when the parent packages update:

- The Cloudflare Vite plugin pins `unenv` 2.0.0-rc.24, including in the latest plugin release. No stable 2.x release exists.
- Miniflare pins `youch` 4.1.0-beta.10, including in the latest Miniflare release. Stable 4.1.1 exists. Wait for Miniflare to change its pin.
- Babel core requires `gensync` 1.0.0-beta.2. No stable 1.x release exists.

## Audit

Checked on 2026-12-18. Full and production-only `pnpm audit` reported zero findings before and after the update. GitHub Dependabot listed zero open alerts on `master`.
