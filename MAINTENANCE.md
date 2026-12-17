# Runtime and dependency maintenance

## Procedure

- Keep Node aligned in `mise.toml`, `.node-version`, and CI. The CI Node version is hard-coded in `.github/workflows/ci.yml`. Keep pnpm aligned in `mise.toml`, `package.json`, and CI.
- Set `compatibility_date` in `wrangler.jsonc` to a date that the installed Workerd supports.
- Before pushing a review branch, check Cloudflare Workers Builds. The [previous maintenance branch build](https://dash.cloudflare.com/cb7a224f7b0d7d9e98e448535ec0e74a/workers/services/view/pdf-optimizer/production/builds/86ad714d-54b1-462c-8dc0-b4df00676603) uploaded a Worker version and published a branch preview. The repository CI workflow does not perform that step.
- Run `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit`, `pnpm run lint`, `pnpm run format:check`, `pnpm test`, and `pnpm build`.
- Run `pnpm run cf-typegen <path>` with an output path outside the checkout to check Worker type generation.
- Run `pnpm run test:browser <loopback URL>` against the built app. Start Wrangler with `dev --local --config dist/server/wrangler.json` on an unused loopback port with a fresh persistence directory. The app has no database bindings. See [Ghostscript maintenance](docs/ghostscript.md) for browser prerequisites.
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
| `wrangler`                  | 4.173.1  | 4.176.0       |
| `typescript`                | 7.0.2    | 7.1.2         |
| `@wasm-zoo/ghostscript`     | 0.7.2    | 0.7.3         |

### Cloudflare Vite plugin pin

Checked on 2026-12-17. `@cloudflare/vite-plugin` stays at exactly 1.72.1. Version 2.x (latest 2.2.0) no longer reads `wrangler.jsonc` and stops the build until a `cloudflare.config.ts` exists (`npx cf migrate --bundler vite`). That migration changes the deploy configuration and needs a separate, reviewed change. Recheck when the migration is planned.

### Ghostscript pin

Checked on 2026-12-17. `@wasm-zoo/ghostscript` 0.7.2 contains Ghostscript 10.08.0. Version 0.7.3 (published 2026-12-13) contains [Ghostscript 10.08.1](https://github.com/ArtifexSoftware/ghostpdl-downloads/releases/tag/gs10081). It is inside the five-day release age window until 2026-12-18 16:50 UTC. Update it after that time with the procedure in the Ghostscript document, including the browser checks. Keep the exact package pin, provenance, and source notices aligned. See [Ghostscript maintenance](docs/ghostscript.md).

### Transitive prereleases

Checked on 2026-12-17. No project override selects these versions. Recheck when the parent packages update:

- Cloudflare plugin 1.72.1 pins Miniflare 5.20261201.0-beta. Wrangler 4.173.1 uses stable Miniflare 5.20261208.1. The beta leaves with the plugin pin.
- The Cloudflare tools pin unenv 2.0.0-rc.24. A newer release candidate exists, but no stable 2.x is available. The latest Cloudflare tools still require rc.24.
- Miniflare pins youch 4.1.0-beta.10. Stable 4.1.1 exists, but the selected Miniflare requires the beta.
- Babel core requires gensync 1.0.0-beta.2. No stable 1.x is available.
- Wrangler pins the Cloudflare SDK at 5.2.0. The SDK uses formdata-node 4.4.1, which pins web-streams-polyfill 4.0.0-beta.3 and deprecated node-domexception 1.0.0. Stable web-streams-polyfill 4.5.1 exists, but formdata-node requires the beta. Recheck when Wrangler updates its SDK.

## Audit

Checked on 2026-12-17. Full and production-only `pnpm audit` report zero findings on the current lockfile. The baseline had 24 development findings: 23 in tar through node-gyp and [one in ws](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) through the Cloudflare tools. Removed the unused direct native build tools and updated the Cloudflare tools to resolve ws 8.23.1. The previous [picomatch alert](https://github.com/jfranciscosousa/pdf-optimizer/security/dependabot/75) was withdrawn. GitHub still lists nine open development alerts for tar on the remote default branch. The local lockfile no longer includes tar.
