import { copyFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const workerDirectory = join(scriptDirectory, "..", "node_modules", "maplibre-gl", "dist");
const publicDirectory = join(scriptDirectory, "..", "public", "maplibre");

await mkdir(publicDirectory, { recursive: true });

for (const file of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  await copyFile(join(workerDirectory, file), join(publicDirectory, file));
}
