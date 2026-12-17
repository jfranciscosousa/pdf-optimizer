# Runtime and dependency maintenance

## Procedure

- Keep Node aligned in `mise.toml`, `.node-version`, and CI. The CI Node version is hard-coded in `.github/workflows/ci.yml`. Keep pnpm aligned in `mise.toml`, `package.json`, and CI.
- Set `compatibilityDate` in `cloudflare.config.ts` to a date that the installed Workerd supports.
- Before pushing a review branch, check Cloudflare Workers Builds. The [previous maintenance branch build](https://dash.cloudflare.com/cb7a224f7b0d7d9e98e448535ec0e74a/workers/services/view/pdf-optimizer/production/builds/86ad714d-54b1-462c-8dc0-b4df00676603) uploaded a Worker version and published a branch preview. The repository CI workflow does not perform that step.
- Run `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, `pnpm run lint`, `pnpm run format:check`, `pnpm test`, and `pnpm build`.
- `pnpm build` writes Worker types to `.cloudflare/types`. Run `pnpm exec cf deploy --dry-run` to check the deploy output. Never run `cf deploy` or `wrangler deploy` without a dry run.
- Run `pnpm run test:browser <loopback URL>` against the built app. Start `pnpm exec vite preview --host 127.0.0.1 --port <port>` on an unused loopback port with a fresh persistence directory. The app has no database bindings. See [Ghostscript maintenance](docs/ghostscript.md) for browser prerequisites.
- Builds can rewrite the tracked route tree. Restore the generated formatting diff after the build and before checking formatting or committing.

## Temporary state

### Release age

Checked on 2026-12-17. Keep the five-day `minimumReleaseAge` in `pnpm-workspace.yaml`. Recheck these packages after their latest stable versions pass the cutoff.

| Package                     | Selected | Latest stable |
| --------------------------- | -------- | ------------- |
| `@oxlint/plugins`, `oxlint` | 1.97.0   | 1.98.0        |
| `oxfmt`                     | 0.82.0   | 0.83.0        |
| `vite`                      | 8.4.2    | 8.4.4         |
| `lucide-react`              | 1.91.0   | 1.94.0        |
| `typescript`                | 7.0.2    | 7.1.2         |
| `@wasm-zoo/ghostscript`     | 0.7.2    | 0.7.3         |

### Ghostscript pin

Checked on 2026-12-17. `@wasm-zoo/ghostscript` 0.7.2 contains Ghostscript 10.08.0. Version 0.7.3 (published 2026-12-13) contains [Ghostscript 10.08.1](https://github.com/ArtifexSoftware/ghostpdl-downloads/releases/tag/gs10081). It is inside the five-day release age window until 2026-12-18 16:50 UTC. Update it after that time with the procedure in the Ghostscript document, including the browser checks. Keep the exact package pin, provenance, and source notices aligned. See [Ghostscript maintenance](docs/ghostscript.md).

### Transitive prereleases

Checked on 2026-12-17. No project override selects these versions. Recheck when the parent packages update:

- The Cloudflare tools pin unenv 2.0.0-rc.24. A newer release candidate exists, but no stable 2.x is available. The latest Cloudflare tools still require rc.24.
- Miniflare pins youch 4.1.0-beta.10. Stable 4.1.1 exists, but the selected Miniflare requires the beta.
- Babel core requires gensync 1.0.0-beta.2. No stable 1.x is available.

## Audit

Checked on 2026-12-17. Full and production-only `pnpm audit` report zero findings on the current lockfile. The baseline had 24 development findings: 23 in tar through node-gyp and [one in ws](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) through the Cloudflare tools. Removed the unused direct native build tools and updated the Cloudflare tools to resolve ws 8.23.1. The previous [picomatch alert](https://github.com/jfranciscosousa/pdf-optimizer/security/dependabot/75) was withdrawn. GitHub still lists nine open development alerts for tar on the remote default branch. The local lockfile no longer includes tar.
