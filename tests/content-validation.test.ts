import test from "node:test";
import assert from "node:assert/strict";
import { parseExperience, parseLab, parseProfile, parseProject, validatePortfolio } from "../src/content/validation.ts";

test("profile requires its essential presentation fields", () => {
  assert.throws(() => parseProfile({ name: "A" }), /eyebrow/);
});
test("profile skill groups require a category and non-empty skill list", () => {
  const sections = ["work", "school", "certifications", "links", "lab"].map((id) => ({
    id, label: id, description: id,
  }));
  const profile = parseProfile({
    name: "Josef", eyebrow: "Engineer", headline: "Building", intro: "Hello",
    sections, skills: [{ category: "Embedded", items: ["C++"] }],
  });
  assert.equal(profile.skills?.[0].items[0], "C++");
  assert.throws(() => parseProfile({
    name: "Josef", eyebrow: "Engineer", headline: "Building", intro: "Hello", sections,
    skills: [{ category: "Embedded", items: [] }],
  }), /skills\[0\]\.items/);
});
test("project links are optional, but malformed links are rejected", () => {
  const project = parseProject({ id: "x", title: "X", summary: "Summary", tags: [] }, "project");
  assert.equal(project.repositoryUrl, undefined);
  assert.throws(() => parseProject({
    id: "x", title: "X", summary: "Summary", tags: [], demoUrl: "javascript:alert(1)",
  }, "project"), /demoUrl/);
  assert.throws(() => parseProject({
    id: "x", title: "X", summary: "Summary", tags: [], cover: "//example.test/cover.png",
  }, "project"), /cover/);
});
test("lab paths remain local and confined", () => {
  assert.throws(() => parseLab({
    id: "x", title: "X", summary: "Summary", path: "../private.html",
  }, "lab"), /safe local path/);
});
test("experience records require valid month dates and a known category", () => {
  const experience = parseExperience({
    id: "internship", role: "Intern", organization: "Example",
    category: "Internship", startDate: "2026-03", endDate: "2026-08",
    summary: "Worked on embedded systems.", highlights: ["Built firmware."],
  }, "experience");
  assert.equal(experience.startDate, "2026-03");
  assert.throws(() => parseExperience({
    id: "internship", role: "Intern", organization: "Example",
    category: "Internship", startDate: "2026-13",
    summary: "Worked on embedded systems.", highlights: ["Built firmware."],
  }, "experience"), /YYYY-MM/);
  assert.throws(() => parseExperience({
    id: "internship", role: "Intern", organization: "Example",
    category: "Job", startDate: "2026-03",
    summary: "Worked on embedded systems.", highlights: ["Built firmware."],
  }, "experience"), /category/);
});
test("duplicate content IDs fail validation", () => {
  const one = { id: "same" };
  assert.throws(() => validatePortfolio({
    profile: {} as never, links: {} as never,
    projects: [one, one] as never, experiences: [], school: [], certifications: [], labs: [],
  }), /Duplicate project id/);
});
