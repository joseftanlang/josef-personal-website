import type {
  Certification, Experience, Lab, LinksContent, PortfolioContent, PortfolioLink, Profile,
  Project, SchoolEntry, SkillGroup,
} from "./types";

type RecordValue = Record<string, unknown>;

export function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function requiredString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim() === "") throw new Error(`${path} must be a non-empty string`);
  return value;
}
function optionalString(value: unknown, path: string): string | undefined {
  if (value === undefined || value === "") return undefined;
  return requiredString(value, path);
}
function stringArray(value: unknown, path: string, optional = false): string[] {
  if (value === undefined && optional) return [];
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string" || !entry.trim())) {
    throw new Error(`${path} must be an array of non-empty strings`);
  }
  return value;
}
function validUrl(value: unknown, path: string): string | undefined {
  const url = optionalString(value, path);
  if (url && (url.startsWith("//") || (!url.startsWith("/") && !url.startsWith("./") && !/^(https?:|mailto:)/i.test(url)))) {
    throw new Error(`${path} must be a relative path, http(s) URL, or mailto link`);
  }
  return url;
}
function mediaUrl(value: unknown, path: string): string | undefined {
  const url = validUrl(value, path);
  if (url && /^mailto:/i.test(url)) throw new Error(`${path} must be a media path or http(s) URL`);
  return url;
}
function objectArray<T>(value: unknown, path: string, parse: (item: RecordValue, itemPath: string) => T): T[] {
  if (!Array.isArray(value)) throw new Error(`${path} must be an array`);
  return value.map((item, index) => {
    const itemPath = `${path}[${index}]`;
    if (!isRecord(item)) throw new Error(`${itemPath} must be an object`);
    return parse(item, itemPath);
  });
}
function parseSection(value: RecordValue, path: string): Profile["sections"][number] {
  const id = requiredString(value.id, `${path}.id`);
  if (!["work", "school", "certifications", "links", "lab"].includes(id)) {
    throw new Error(`${path}.id must be one of work, school, certifications, links, lab`);
  }
  return { id: id as Profile["sections"][number]["id"], label: requiredString(value.label, `${path}.label`), description: requiredString(value.description, `${path}.description`) };
}
function parseSkillGroup(value: RecordValue, path: string): SkillGroup {
  const items = stringArray(value.items, `${path}.items`);
  if (items.length === 0) throw new Error(`${path}.items must contain at least one skill`);
  return {
    category: requiredString(value.category, `${path}.category`),
    items,
  };
}
export function parseProfile(value: unknown, path = "profile.json"): Profile {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  const name = requiredString(value.name, `${path}.name`);
  const eyebrow = requiredString(value.eyebrow, `${path}.eyebrow`);
  const headline = requiredString(value.headline, `${path}.headline`);
  const intro = requiredString(value.intro, `${path}.intro`);
  const sections = objectArray(value.sections, `${path}.sections`, parseSection);
  const ids = sections.map((section) => section.id);
  if (new Set(ids).size !== ids.length) throw new Error(`${path}.sections must not contain duplicate ids`);
  const expectedSections = ["work", "school", "certifications", "links", "lab"];
  if (expectedSections.some((id) => !ids.includes(id as Profile["sections"][number]["id"]))) {
    throw new Error(`${path}.sections must include work, school, certifications, links, and lab`);
  }
  return {
    name, eyebrow, headline, intro,
    location: optionalString(value.location, `${path}.location`),
    avatar: mediaUrl(value.avatar, `${path}.avatar`),
    skills: value.skills === undefined ? [] : objectArray(value.skills, `${path}.skills`, parseSkillGroup),
    sections,
  };
}
export function parseLinks(value: unknown, path = "links.json"): LinksContent {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  const links = objectArray<PortfolioLink>(value.links, `${path}.links`, (item, itemPath) => ({
    label: requiredString(item.label, `${itemPath}.label`),
    url: requiredString(validUrl(item.url, `${itemPath}.url`), `${itemPath}.url`),
    kind: optionalString(item.kind, `${itemPath}.kind`),
  }));
  return { links };
}
export function parseProject(value: unknown, path: string): Project {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  return {
    id: requiredString(value.id, `${path}.id`), title: requiredString(value.title, `${path}.title`),
    summary: requiredString(value.summary, `${path}.summary`), tags: stringArray(value.tags, `${path}.tags`),
    featured: value.featured === undefined ? false : typeof value.featured === "boolean" ? value.featured : (() => { throw new Error(`${path}.featured must be a boolean`); })(),
    cover: mediaUrl(value.cover, `${path}.cover`), problem: optionalString(value.problem, `${path}.problem`),
    role: optionalString(value.role, `${path}.role`), stack: stringArray(value.stack, `${path}.stack`, true),
    lessons: optionalString(value.lessons, `${path}.lessons`), repositoryUrl: validUrl(value.repositoryUrl, `${path}.repositoryUrl`),
    demoUrl: validUrl(value.demoUrl, `${path}.demoUrl`), demoPath: mediaUrl(value.demoPath, `${path}.demoPath`),
  };
}
function monthDate(value: unknown, path: string): string {
  const date = requiredString(value, path);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(date)) throw new Error(`${path} must use YYYY-MM format`);
  return date;
}
export function parseExperience(value: unknown, path: string): Experience {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  const category = requiredString(value.category, `${path}.category`);
  if (!["Leadership", "Internship", "Volunteer"].includes(category)) {
    throw new Error(`${path}.category must be Leadership, Internship, or Volunteer`);
  }
  const endDate = optionalString(value.endDate, `${path}.endDate`);
  if (endDate && endDate !== "present") monthDate(endDate, `${path}.endDate`);
  return {
    id: requiredString(value.id, `${path}.id`),
    role: requiredString(value.role, `${path}.role`),
    organization: requiredString(value.organization, `${path}.organization`),
    category: category as Experience["category"],
    startDate: monthDate(value.startDate, `${path}.startDate`),
    endDate,
    location: optionalString(value.location, `${path}.location`),
    summary: requiredString(value.summary, `${path}.summary`),
    highlights: stringArray(value.highlights, `${path}.highlights`),
    skills: stringArray(value.skills, `${path}.skills`, true),
  };
}
export function parseSchool(value: unknown, path: string): SchoolEntry {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  return {
    id: requiredString(value.id, `${path}.id`), institution: requiredString(value.institution, `${path}.institution`),
    program: requiredString(value.program, `${path}.program`), startDate: optionalString(value.startDate, `${path}.startDate`),
    endDate: optionalString(value.endDate, `${path}.endDate`), summary: requiredString(value.summary, `${path}.summary`),
    coursework: stringArray(value.coursework, `${path}.coursework`, true), awards: stringArray(value.awards, `${path}.awards`, true),
  };
}
export function parseCertification(value: unknown, path: string): Certification {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  return {
    id: requiredString(value.id, `${path}.id`), name: requiredString(value.name, `${path}.name`),
    issuer: requiredString(value.issuer, `${path}.issuer`), date: optionalString(value.date, `${path}.date`),
    credentialId: optionalString(value.credentialId, `${path}.credentialId`),
    verificationUrl: validUrl(value.verificationUrl, `${path}.verificationUrl`), badge: mediaUrl(value.badge, `${path}.badge`),
    certificate: mediaUrl(value.certificate, `${path}.certificate`), summary: optionalString(value.summary, `${path}.summary`),
  };
}
export function parseLab(value: unknown, path: string): Lab {
  if (!isRecord(value)) throw new Error(`${path} must be an object`);
  const labPath = requiredString(value.path, `${path}.path`);
  if (/^(https?:)?\/\//i.test(labPath) || labPath.includes("..")) throw new Error(`${path}.path must be a safe local path`);
  return {
    id: requiredString(value.id, `${path}.id`), title: requiredString(value.title, `${path}.title`),
    summary: requiredString(value.summary, `${path}.summary`), audience: optionalString(value.audience, `${path}.audience`),
    path: labPath, tags: stringArray(value.tags, `${path}.tags`, true),
  };
}
export function validatePortfolio(data: PortfolioContent): PortfolioContent {
  const ids = [
    ["project", data.projects], ["experience", data.experiences], ["school", data.school],
    ["certification", data.certifications], ["lab", data.labs],
  ] as const;
  for (const [kind, entries] of ids) {
    const seen = new Set<string>();
    entries.forEach((entry) => {
      if (seen.has(entry.id)) throw new Error(`Duplicate ${kind} id "${entry.id}"`);
      seen.add(entry.id);
    });
  }
  return data;
}
