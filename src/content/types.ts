export type SectionId = "home" | "work" | "school" | "certifications" | "links" | "lab";
export type PortfolioSectionId = Exclude<SectionId, "home">;

export interface Profile {
  name: string;
  eyebrow: string;
  headline: string;
  intro: string;
  location?: string;
  avatar?: string;
  skills?: SkillGroup[];
  sections: { id: PortfolioSectionId; label: string; description: string }[];
}
export interface SkillGroup { category: string; items: string[] }
export interface PortfolioLink { label: string; url: string; kind?: string }
export interface LinksContent { links: PortfolioLink[] }
export type ExperienceCategory = "Leadership" | "Internship" | "Volunteer";
export interface Experience {
  id: string; role: string; organization: string; category: ExperienceCategory;
  startDate: string; endDate?: string; location?: string; summary: string;
  highlights: string[]; skills?: string[];
}
export interface Project {
  id: string; title: string; summary: string; tags: string[];
  featured?: boolean; cover?: string; problem?: string; role?: string;
  stack?: string[]; lessons?: string; repositoryUrl?: string; demoUrl?: string; demoPath?: string;
}
export interface SchoolEntry {
  id: string; institution: string; program: string; startDate?: string; endDate?: string;
  summary: string; coursework?: string[]; awards?: string[];
}
export interface Certification {
  id: string; name: string; issuer: string; date?: string; credentialId?: string;
  verificationUrl?: string; badge?: string; certificate?: string; summary?: string;
}
export interface Lab {
  id: string; title: string; summary: string; audience?: string; path: string; tags?: string[];
}
export interface PortfolioContent {
  profile: Profile; links: LinksContent; projects: Project[]; experiences: Experience[];
  school: SchoolEntry[]; certifications: Certification[]; labs: Lab[];
}
