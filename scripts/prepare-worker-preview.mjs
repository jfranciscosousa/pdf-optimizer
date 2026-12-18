import { readFile, writeFile } from "node:fs/promises";

// Wrangler rejects the cf build output at the project root. Point it at the built Worker instead.
const workerDir = new URL(
  "../.cloudflare/output/v1/workers/default/",
  import.meta.url,
);
const worker = JSON.parse(
  await readFile(new URL("worker.config.json", workerDir), "utf8"),
);

const config = {
  name: worker.name,
  main: `./bundle/${worker.manifest.mainModule}`,
  compatibility_date: worker.compatibilityDate,
  compatibility_flags: worker.compatibilityFlags,
  assets: { directory: "./assets" },
  previews: {},
};

await writeFile(
  new URL("wrangler.json", workerDir),
  `${JSON.stringify(config, null, 2)}\n`,
);
