# Ghostscript engine

## Distribution

PDF compression uses Ghostscript **10.08.1**, packaged as
`@wasm-zoo/ghostscript@1.0.0`. This replaces the unversioned vendored loader and
WASM binary. The old binary contains Ghostscript 9.26 resource paths; its exact
build source was not recorded.

Use the published package rather than maintaining a separate compiler fork.
`package.json` pins the package version exactly. `pnpm-lock.yaml` pins its registry
integrity. Vite emits the loader and WASM with content-hashed URLs on the app's
own origin. No CDN or server-side PDF processing is required.

The package runs commands in Web Workers. Files do not persist between commands.
The package rejects nonzero exits, even when it collects partial output.
Commands use `-dSAFER`, `-dPDFSTOPONERROR`, fixed virtual filenames, and a
two-minute execution timeout. The app limits concurrent commands to two to limit
memory use. Each WASM instance starts with 20 MiB of memory and can grow. No
SharedArrayBuffer is required. This package build does not include Tesseract OCR.

The three compression profiles retain their resolution, downsampling, and JPEG
quality settings. Image codecs use each Ghostscript preset's defaults rather than
forcing JPEG for every image. This can change output sizes and image quality.
A small or already compressed PDF can become larger.

## Source and build pins

- [Published package and build source](https://github.com/ttomohisa/wasm-zoo/tree/91195d3128e388ab3c5bf6bfee799beec44c47b8)
- [Pinned Ghostscript build recipe](https://github.com/ttomohisa/wasm-zoo/tree/91195d3128e388ab3c5bf6bfee799beec44c47b8/builders/ghostscript)
- [Source archive with build recipe](https://github.com/ttomohisa/wasm-zoo/releases/download/ghostscript-v1.0.0/ghostscript-sources-10.08.1-zoo-1.0.0.tar.gz)
- [Official Ghostscript source archive](https://github.com/ArtifexSoftware/ghostpdl-downloads/releases/download/gs10081/ghostscript-10.08.1.tar.xz)

| Item                    | Pin                                                                |
| ----------------------- | ------------------------------------------------------------------ |
| Ghostscript             | 10.08.1                                                            |
| WASM Zoo builder        | 1.0.0, commit `91195d3128e388ab3c5bf6bfee799beec44c47b8`           |
| Emscripten              | 6.0.7, commit `4483d70a78098ed5d860dff2dc21f3025b2da2ee`           |
| Official source SHA-256 | `d0fd005b1c4bdefdc7f4810c944854475579cd0d64dfdb4aca45203d8744eca8` |
| Loader SHA-256          | `d1dda9bceaa02c29863aaef6978a8c346d78cfb63f4b62238ce96e84bc52832b` |
| WASM SHA-256            | `d946882927d33ce59e637f058417eeb05f3b65fc108d74137851a7c2d05fe910` |

`scripts/ghostscript-assets.ts` checks the runtime files against the package's
manifest before serving or building. It also publishes the license notices,
manifest, build information, provenance metadata, and SBOM under
`/licenses/ghostscript/`. These files come from the installed package. They are
not generated into the source checkout.

The Ghostscript release asset digest matches the source archive SHA-256 in the
package manifest. The build recipe downloads and checks that archive.

`npm audit signatures` verified the registry signature and npm provenance
attestation for package version 1.0.0 in a separate temporary directory. This
verifies the publisher/build link, not the safety of all upstream code.

## Update procedure

1. Check the package release, Ghostscript release, source archive, licenses, and
   build changes. Confirm that the package contains the intended engine version.
2. Verify the registry signature and provenance in a temporary directory. Do not
   create an npm lockfile in this pnpm project.
3. Run `pnpm add --save-exact @wasm-zoo/ghostscript@<version>`. Keep the repository's
   minimum release age policy.
4. Update the engine assertion in `tests/ghostscript.test.mjs`, this document, and
   the version-specific source archive link on the license page.
5. Run install, tests, formatting, lint, typecheck, and build. Test the built app
   with text, scanned images, mixed page sizes, rotated pages, transparency,
   malformed input, multiple files, and all three compression levels.
6. Check output page geometry, readable content, fonts, image quality, and errors.
   Check that runtime and PDF requests stay on the local origin or use blob URLs.
7. Do not commit build output, generated PDF fixtures, or downloaded test results.

To rebuild the engine independently, check out the pinned upstream builder outside
this repository and follow its build instructions. It requires Docker Buildx,
Node, and its browser test prerequisites. The upstream command is
`bash builders/ghostscript/build.sh browser-full`.
A local source rebuild was not run here because Docker and Emscripten are not
installed. Do not claim byte-for-byte reproducibility without checking a rebuild.

## Local checks

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm run format:check
pnpm lint
pnpm exec tsrs --fast --noEmit
pnpm build

# Generate synthetic fixtures outside the checkout.
pnpm exec node scripts/create-ghostscript-fixtures.mjs /tmp/pdf-optimizer-fixtures

# Start only the local Workers runtime for browser checks.
pnpm exec vite preview --host 127.0.0.1 --port 8791
```

With a preinstalled `agent-browser` and local Chromium, run the repeatable browser
checks against that local server:

```bash
pnpm run test:browser
# Or test an existing local Vite development server.
pnpm run test:browser http://127.0.0.1:3000
```

The browser script creates an isolated session, uses the upload and compression
controls, downloads results outside the checkout, checks PDF geometry/fonts/image
downsampling with pdf-lib, tests malformed-input recovery, and checks the Portuguese
license page. It closes its browser session. It does not start or stop the app server.
It accepts only loopback server URLs and installs no browser or test tools.

Use the `/optimize` controls to process the fixtures at each compression level.
Download the results and inspect them with an independent PDF parser/viewer.
`invalid.pdf` must show an error and must not offer a download. A new valid request
must still succeed after that failure.

Unit tests cover CLI arguments, timeout configuration, output validation, error
propagation, input URL cleanup, engine hashes, and license assets. They use a fake
runtime and do not execute WASM. Browser checks execute the real WASM engine.
Synthetic fixtures do not cover every PDF feature. Forms, signatures, PDF/A,
accessibility tags, encrypted files, unusual fonts, and very large PDFs need
separate regression coverage. Compression can rewrite or remove such features.

## Licensing

Ghostscript is **AGPL-3.0-or-later**, not MIT. The wrapper has its own MIT notice;
linked components have additional notices. The license page links the bundled
notices and the matching source archive/build recipe. The project's existing
license text remains unchanged.

These notices do not establish that the complete application complies with the
AGPL. Before distribution or deployment, the project owner must review the
combined application's license and corresponding-source obligations. Do not
assume a Web Worker boundary removes those obligations. This issue already
applied to the previous Ghostscript binary.
