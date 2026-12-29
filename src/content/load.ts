import profileJson from "../../content/profile.json";
import linksJson from "../../content/links.json";
import {
  parseCertification, parseExperience, parseLab, parseLinks, parseProfile, parseProject, parseSchool, validatePortfolio,
} from "./validation";
import type { PortfolioContent } from "./types";

const projects = Object.values(import.meta.glob("../../content/projects/*/meta.json", { eager: true, import: "default" }));
const experiences = Object.values(import.meta.glob("../../content/experience/*/meta.json", { eager: true, import: "default" }));
const schools = Object.values(import.meta.glob("../../content/school/*/meta.json", { eager: true, import: "default" }));
const certifications = Object.values(import.meta.glob("../../content/certifications/*/meta.json", { eager: true, import: "default" }));
const labs = Object.values(import.meta.glob("../../content/labs/*/meta.json", { eager: true, import: "default" }));

// Adding a folder with meta.json automatically adds an entry; page components never duplicate content.
export const portfolio: PortfolioContent = validatePortfolio({
  profile: parseProfile(profileJson),
  links: parseLinks(linksJson),
  projects: projects.map((item, index) => parseProject(item, `projects[${index}]`)),
  experiences: experiences.map((item, index) => parseExperience(item, `experience[${index}]`))
    .sort((a, b) => b.startDate.localeCompare(a.startDate)),
  school: schools.map((item, index) => parseSchool(item, `school[${index}]`))
    .sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? "")),
  certifications: certifications.map((item, index) => parseCertification(item, `certifications[${index}]`)),
  labs: labs.map((item, index) => parseLab(item, `labs[${index}]`)),
});
