import { cp, mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";

const source = "content/labs";
const target = "dist/labs";
await mkdir(target, { recursive: true });
for (const entry of await readdir(source, { withFileTypes: true })) {
  if (entry.isDirectory()) await cp(join(source, entry.name), join(target, entry.name), { recursive: true });
}
for (const folder of ["projects", "experience", "school", "certifications"]) {
  const from = join("content", folder);
  const to = join("dist", "content", folder);
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    if (entry.isDirectory()) await cp(join(from, entry.name), join(to, entry.name), { recursive: true });
  }
}
console.log("Copied self-contained labs and optional portfolio media to dist.");
