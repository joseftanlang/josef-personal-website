import { readdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import {
  parseCertification, parseExperience, parseLab, parseLinks, parseProfile, parseProject, parseSchool, validatePortfolio,
} from "../src/content/validation.ts";

const root = resolve("content");
async function readJson(path: string): Promise<unknown> {
  try { return JSON.parse(await readFile(path, "utf8")) as unknown; }
  catch (error) { throw new Error(`${path}: ${error instanceof Error ? error.message : String(error)}`); }
}
async function readEntries<T>(folder: string, parser: (data: unknown, path: string) => T): Promise<T[]> {
  const names = await readdir(join(root, folder), { withFileTypes: true });
  const dirs = names.filter((item) => item.isDirectory()).map((item) => item.name).sort();
  return Promise.all(dirs.map(async (id) => {
    const metaPath = `${folder}/${id}/meta.json`;
    const entry = parser(await readJson(join(root, folder, id, "meta.json")), metaPath);
    if ((entry as T & { id?: unknown }).id !== id) throw new Error(`${metaPath}: id must match its containing folder name`);
    return entry;
  }));
}
try {
  const portfolio = validatePortfolio({
    profile: parseProfile(await readJson(join(root, "profile.json"))),
    links: parseLinks(await readJson(join(root, "links.json"))),
    projects: await readEntries("projects", parseProject),
    experiences: await readEntries("experience", parseExperience),
    school: await readEntries("school", parseSchool),
    certifications: await readEntries("certifications", parseCertification),
    labs: await readEntries("labs", parseLab),
  });
  console.log(`Content OK: profile, ${portfolio.projects.length} projects, ${portfolio.experiences.length} experience entries, ${portfolio.school.length} school entries, ${portfolio.certifications.length} credentials, ${portfolio.links.links.length} links, ${portfolio.labs.length} labs.`);
} catch (error) {
  console.error(`Content validation failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
