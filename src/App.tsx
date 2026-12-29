import { useEffect, useMemo, useRef, useState } from "react";
import { portfolio } from "./content/load";
import type {
  Certification, Experience, Lab, Project, SchoolEntry, SectionId,
} from "./content/types";

type Detail =
  | { kind: "project"; item: Project }
  | { kind: "experience"; item: Experience }
  | { kind: "school"; item: SchoolEntry }
  | { kind: "certification"; item: Certification }
  | { kind: "lab"; item: Lab }
  | null;
type DetailItem = Exclude<Detail, null>["item"];
type DetailKind = Exclude<Detail, null>["kind"];
type SearchHit = { key: string; title: string; summary: string; section: SectionId; detail: Detail };

const { profile, projects, experiences, school, certifications, links, labs } = portfolio;
const sectionLabels: Record<SectionId, string> = {
  home: "Home", work: "Work", school: "School", certifications: "Credentials", links: "Links", lab: "Learning lab",
};
const tourOrder: SectionId[] = ["home", "work", "school", "certifications", "links", "lab"];
const BASE = import.meta.env.BASE_URL;
const assetUrl = (path?: string) => path ? (/^https?:\/\//i.test(path) ? path : `${BASE}${path.replace(/^\/+/, "")}`) : "";
const external = (url: string) => /^https?:\/\//i.test(url);

function App() {
  const [section, setSection] = useState<SectionId>("home");
  const [detail, setDetail] = useState<Detail>(null);
  const [flatMode, setFlatMode] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [motionOff, setMotionOff] = useState(false);
  const reducedMotion = systemReducedMotion || motionOff;
  const [tourIndex, setTourIndex] = useState(-1);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReducedMotion(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  useEffect(() => {
    if (tourIndex < 0) return;
    const timer = window.setTimeout(() => {
      if (tourIndex >= tourOrder.length - 1) setTourIndex(-1);
      else setTourIndex((index) => index + 1);
    }, reducedMotion ? 1700 : 2400);
    return () => window.clearTimeout(timer);
  }, [tourIndex, reducedMotion]);
  useEffect(() => {
    if (tourIndex >= 0) setSection(tourOrder[tourIndex]);
  }, [tourIndex]);

  const searchResults = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (term.length < 2) return [];
    const entries: SearchHit[] = [
      { key: "profile", title: profile.name, summary: `${profile.eyebrow} ${profile.headline} ${profile.intro} ${profile.location ?? ""} ${profile.skills?.flatMap((group) => [group.category, ...group.items]).join(" ") ?? ""}`, section: "home", detail: null },
      ...links.links.map((item) => ({ key: `link-${item.label}`, title: item.label, summary: item.kind ?? "", section: "links" as const, detail: null })),
      ...projects.map((item) => ({ key: `project-${item.id}`, title: item.title, summary: `${item.summary} ${item.tags.join(" ")}`, section: "work" as const, detail: { kind: "project", item } as Detail })),
      ...experiences.map((item) => ({ key: `experience-${item.id}`, title: item.role, summary: `${item.organization} ${item.category} ${item.summary} ${item.highlights.join(" ")} ${item.skills?.join(" ") ?? ""}`, section: "work" as const, detail: { kind: "experience", item } as Detail })),
      ...school.map((item) => ({ key: `school-${item.id}`, title: item.institution, summary: `${item.program} ${item.summary}`, section: "school" as const, detail: { kind: "school", item } as Detail })),
      ...certifications.map((item) => ({ key: `certification-${item.id}`, title: item.name, summary: `${item.issuer} ${item.summary ?? ""}`, section: "certifications" as const, detail: { kind: "certification", item } as Detail })),
      ...labs.map((item) => ({ key: `lab-${item.id}`, title: item.title, summary: `${item.summary} ${item.tags?.join(" ") ?? ""}`, section: "lab" as const, detail: { kind: "lab", item } as Detail })),
    ];
    return entries.filter((entry) => `${entry.title} ${entry.summary}`.toLocaleLowerCase().includes(term)).slice(0, 6);
  }, [query]);

  const navigate = (next: SectionId) => {
    setSection(next);
    setDetail(null);
    setTourIndex(-1);
  };
  const selectDetail = (kind: DetailKind, item: DetailItem) => {
    setDetail({ kind, item } as Detail);
  };
  const chooseSearch = (result: SearchHit) => {
    navigate(result.section);
    setDetail(result.detail);
    setQuery("");
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); navigate("home"); }}>
          <span className="brand-mark" aria-hidden="true">
            {profile.avatar ? <img src={assetUrl(profile.avatar)} alt="" /> : "J."}
          </span>
          <span><strong>{profile.name}</strong><small>Personal portfolio</small></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          {tourOrder.map((id) => (
            <button key={id} className={section === id ? "nav-link active" : "nav-link"} aria-current={section === id ? "page" : undefined} onClick={() => navigate(id)}>
              {sectionLabels[id]}
            </button>
          ))}
        </nav>
          <div className="mode-controls" aria-label="Experience controls">
          <button className={`mode-button ${flatMode ? "selected" : ""}`} onClick={() => setFlatMode((value) => !value)} aria-pressed={flatMode} title="Switch between 3D and 2D section views">
            <span aria-hidden="true">{flatMode ? "▦" : "◇"}</span><span>{flatMode ? "2D view" : "3D view"}</span>
          </button>
          <button className={`motion-button ${reducedMotion ? "selected" : ""}`} onClick={() => setMotionOff((value) => !value)} aria-pressed={reducedMotion} title={systemReducedMotion ? "Reduced motion is enabled by your system preference" : "Reduce camera and interface movement"}>
            <span aria-hidden="true">◌</span><span>{systemReducedMotion ? "System motion" : reducedMotion ? "Motion off" : "Motion on"}</span>
          </button>
        </div>
      </header>

      <main id="main-content" className="page-layout">
        <section className="hub-column" aria-label="Interactive portfolio sections">
          <div className="section-kicker"><span className="live-dot" /> A SMALL WORLD TO EXPLORE <span className="kicker-divider">/</span> {flatMode ? "2D VIEW" : "3D OBJECTS"}</div>
          <div className={`hub-frame ${flatMode ? "flat-mode" : ""} ${reducedMotion ? "reduce-motion" : ""}`}>
            <div className="hub-heading">
              <div><p className="eyebrow">I’m glad you’re here</p><h1>A little world<br /><em>of what I do.</em></h1></div>
              <span className="hub-index">{String(tourOrder.indexOf(section) + 1).padStart(2, "0")} <span>/</span> 06</span>
            </div>
            {projects.find((project) => project.featured) && (() => {
              const featured = projects.find((project) => project.featured)!;
              return <button className="featured-strip" onClick={() => { navigate("work"); setDetail({ kind: "project", item: featured }); }}>
                <span className="featured-mark" aria-hidden="true">✳</span>
                <span className="featured-copy"><small>ON MY DESK <i>·</i> SOMETHING I MADE</small><strong>{featured.title}</strong></span>
                <span className="featured-arrow" aria-hidden="true">↗</span>
              </button>;
            })()}
            <div
              className={`section-scene ${flatMode ? "scene-flat" : ""} ${tourIndex >= 0 ? "touring" : ""}`}
              data-view={section}
            >
              <div className="scene-backdrop" aria-hidden="true" />
              <div className="scene-spotlight" aria-hidden="true" />
              <div className="zone-layer">
                {tourOrder.map((id, index) => (
                  <button
                    className={`scene-zone zone-${id} ${section === id ? "zone-active" : ""}`}
                    key={id}
                    aria-label={`Explore ${sectionLabels[id]} section`}
                    aria-pressed={section === id}
                    onClick={() => navigate(id)}
                  >
                    <span className={`zone-object object-${id}`} aria-hidden="true">
                      {id === "home" && <>{profile.avatar ? <span className="home-avatar"><img src={assetUrl(profile.avatar)} alt="" /></span> : <i>J</i>}<b>✦</b></>}
                      {id === "work" && <><i className="project-card-back" /><i className="project-card-front"><b>{"{}"}</b><em><i /><i /><i /></em></i></>}
                      {id === "school" && <><i className="book-page book-left" /><i className="book-page book-right" /><b className="book-spine" /></>}
                      {id === "certifications" && <><i className="medal-ribbon ribbon-left" /><i className="medal-ribbon ribbon-right" /><b className="medal-face">✦</b></>}
                      {id === "links" && <><i className="chain-link chain-left" /><i className="chain-link chain-right" /><b className="chain-spark">•</b></>}
                      {id === "lab" && <><i className="flask-neck" /><b className="flask-body" /><em className="flask-liquid" /><span className="flask-bubble bubble-one" /><span className="flask-bubble bubble-two" /></>}
                    </span>
                    <span className="zone-copy">
                      <strong>{sectionLabels[id]}</strong>
                      <small>{["Start here", "Roles & community", "Where I learned", "Little milestones", "Say hello", "Try something"][index]}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="hub-footer">
              <button className="tour-button" onClick={() => { setDetail(null); setTourIndex(0); }}>
                <span aria-hidden="true">◉</span> Take the tour
              </button>
              {tourIndex >= 0 ? (
                <button className="text-button stop-tour" onClick={() => setTourIndex(-1)}>Stop tour <span aria-hidden="true">×</span></button>
              ) : (
                <span className="map-hint"><span aria-hidden="true">✦</span> Pick a topic to bring it into focus</span>
              )}
              <span className="hub-coordinates" aria-hidden="true">LIGHT FOLLOWS YOU</span>
            </div>
          </div>

          <div className="quick-links" aria-label="Quick section links">
            <span>Explore</span>
            {profile.sections.map((item) => <button key={item.id} onClick={() => navigate(item.id)}>{item.label}<span aria-hidden="true">↗</span></button>)}
          </div>
        </section>

        <section className="content-column" aria-label={`${sectionLabels[section]} content`}>
          <div className="content-topline"><span className="content-index">{String(tourOrder.indexOf(section) + 1).padStart(2, "0")}</span><span className="content-line" /><span className="content-location">PORTFOLIO GUIDE</span></div>
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <label className="visually-hidden" htmlFor="portfolio-search">Search portfolio</label>
            <input ref={searchRef} id="portfolio-search" type="search" aria-controls="search-results" aria-expanded={query.trim().length >= 2} value={query} placeholder="Search the portfolio…" onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }} />
            <kbd>⌘ K</kbd>
            {query.trim().length >= 2 && <SearchPopover results={searchResults} onChoose={chooseSearch} query={query} />}
          </div>
          <div className="section-content" aria-live="polite" aria-atomic="false">
            {detail ? (
              <DetailView detail={detail} onClose={() => setDetail(null)} />
            ) : (
              <SectionView section={section} onSelect={selectDetail} onNavigate={navigate} />
            )}
          </div>
          <footer className="content-footer"><span>MADE TO BE EXPLORED</span><span>STATIC · ACCESSIBLE · CONTENT-DRIVEN</span></footer>
        </section>
      </main>
    </div>
  );
}

function SearchPopover({ results, onChoose, query }: { results: SearchHit[]; onChoose: (result: SearchHit) => void; query: string }) {
  return (
    <div id="search-results" className="search-popover" role="region" aria-label="Search results">
      {results.length ? results.map((result) => (
        <button key={result.key} onClick={() => onChoose(result)}>
          <span><strong>{result.title}</strong><small>{result.summary}</small></span><span className="result-section">{sectionLabels[result.section]} ↗</span>
        </button>
      )) : <p className="no-results">No results for “{query}”. Try a role, project, credential, or lab.</p>}
    </div>
  );
}

function SectionView({ section, onSelect, onNavigate }: { section: SectionId; onSelect: (kind: DetailKind, item: DetailItem) => void; onNavigate: (section: SectionId) => void }) {
  if (section === "home") return <HomeView onNavigate={onNavigate} />;
  if (section === "work") return <WorkView onSelect={onSelect} />;
  if (section === "school") return <SchoolView onSelect={onSelect} />;
  if (section === "certifications") return <CertificationView onSelect={onSelect} />;
  if (section === "links") return <LinksView />;
  return <LabView onSelect={onSelect} />;
}

function HomeView({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  return (
    <div className="home-panel">
      <p className="eyebrow">{profile.eyebrow}</p>
      <h2>{profile.headline}</h2>
      <p className="intro-copy">{profile.intro}</p>
      {profile.location && <p className="location-label"><span aria-hidden="true">⌖</span> {profile.location}</p>}
      <div className="home-actions">
        <button className="primary-action" onClick={() => onNavigate("work")}>Explore the work <span aria-hidden="true">↗</span></button>
        <button className="secondary-action" onClick={() => onNavigate("links")}>Get in touch</button>
      </div>
      {profile.skills?.length ? <div className="skills-preview">
        <div className="skills-preview-heading"><span>TOOLS & THINGS I DO</span><span aria-hidden="true">✳</span></div>
        {profile.skills.map((group) => <div className="skill-group" key={group.category}>
          <strong>{group.category}</strong>
          <div>{group.items.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div>
        </div>)}
      </div> : null}
      <div className="home-divider" />
      <div className="home-note"><span className="note-icon" aria-hidden="true">✳</span><p>Everything you see here comes from simple content files. <button onClick={() => onNavigate("lab")}>See what’s inside <span aria-hidden="true">→</span></button></p></div>
    </div>
  );
}

function WorkView({ onSelect }: { onSelect: (kind: "experience" | "project", item: Experience | Project) => void }) {
  return (
    <div className="section-view">
      <ViewHeading eyebrow="01 — WORK & COMMUNITY" title="Places I’ve worked and pitched in." description="A few roles, teams, and projects that have shaped how I build." />
      <section className="work-subsection" aria-labelledby="experience-heading">
        <div className="work-subheading"><h3 id="experience-heading">Work & volunteering</h3><span>{experiences.length} roles</span></div>
        {experiences.length ? <div className="experience-list">{experiences.map((experience, index) => (
          <button className="experience-card" key={experience.id} onClick={() => onSelect("experience", experience)}>
            <span className="experience-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="experience-main">
              <span className="experience-meta">{experience.category} <i>·</i> {experienceRange(experience)}</span>
              <strong>{experience.role}</strong>
              <span className="experience-organization">{experience.organization}{experience.location ? ` · ${experience.location}` : ""}</span>
              <small>{experience.summary}</small>
            </span>
            <span className="entry-arrow" aria-hidden="true">↗</span>
          </button>
        ))}</div> : <EmptyState title="The work history is waiting" copy="Add work and volunteering records under content/experience/." />}
      </section>
      <section className="work-subsection" aria-labelledby="projects-heading">
        <div className="work-subheading"><h3 id="projects-heading">Projects</h3><span>Things I’ve made</span></div>
        {projects.length ? <div className="entry-list">{projects.map((project, index) => (
          <button className="entry-card project-card" key={project.id} onClick={() => onSelect("project", project)}>
            <span className="entry-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="project-cover">{project.cover ? <img src={assetUrl(project.cover)} alt="" onError={(event) => { event.currentTarget.remove(); event.currentTarget.parentElement?.classList.add("media-fallback"); }} /> : <span aria-hidden="true">✳</span>}</span>
            <span className="entry-main"><strong>{project.title}</strong><small>{project.summary}</small><span className="tag-row">{project.tags.map((tag) => <em key={tag}>{tag}</em>)}</span></span>
            <span className="entry-arrow" aria-hidden="true">↗</span>
          </button>
        ))}</div> : <EmptyState title="Projects are still on the workbench" copy="I’m getting a few projects ready to share. For now, you can explore the roles and community work above." />}
        <p className="section-footnote"><span aria-hidden="true">↳</span> Optional demos and repository links appear when they’re supplied.</p>
      </section>
    </div>
  );
}

function SchoolView({ onSelect }: { onSelect: (kind: "school", item: SchoolEntry) => void }) {
  return (
    <div className="section-view">
      <ViewHeading eyebrow="02 — LEARNING PATH" title="The long way around." description="A timeline for education, courses, and the things learned along the way." />
      {school.length ? <div className="timeline">{school.map((entry) => (
        <button className="timeline-entry" key={entry.id} onClick={() => onSelect("school", entry)}>
          <span className="timeline-dot" /><span className="timeline-date">{entry.startDate || "Add date"}{entry.endDate ? ` — ${entry.endDate}` : ""}</span>
          <span className="timeline-title">{entry.institution}</span><span className="timeline-program">{entry.program}</span>
          <span className="timeline-summary">{entry.summary}</span><span className="entry-arrow" aria-hidden="true">↗</span>
        </button>
      ))}</div> : <EmptyState title="The timeline is waiting" copy="Add school entries under content/school/." />}
    </div>
  );
}

function CertificationView({ onSelect }: { onSelect: (kind: "certification", item: Certification) => void }) {
  return (
    <div className="section-view">
      <ViewHeading eyebrow="03 — VERIFIED LEARNING" title="Proof of curiosity." description="Credentials and badges, with verification details when available." />
      {certifications.length ? <div className="credential-grid">{certifications.map((credential) => (
        <button className="credential-card" key={credential.id} onClick={() => onSelect("certification", credential)}>
          <span className="credential-badge">{credential.badge ? <img src={assetUrl(credential.badge)} alt="" onError={(event) => { event.currentTarget.remove(); event.currentTarget.parentElement?.classList.add("media-fallback"); }} /> : <span aria-hidden="true">✧</span>}</span>
          <span className="credential-issuer">{credential.issuer}</span><strong>{credential.name}</strong>
          <span className="credential-date">{credential.date || "Date not supplied"}</span><span className="credential-open">View details ↗</span>
        </button>
      ))}</div> : <EmptyState title="No credentials listed" copy="Add verified credentials under content/certifications/." />}
    </div>
  );
}

function LinksView() {
  return (
    <div className="section-view">
      <ViewHeading eyebrow="04 — FIND ME ELSEWHERE" title="Open channels." description="A few places to connect, follow along, or continue the conversation." />
      {links.links.length ? <div className="link-list">{links.links.map((link) => (
        <a className="social-link" href={link.url} key={`${link.label}-${link.url}`} target={external(link.url) ? "_blank" : undefined} rel={external(link.url) ? "noreferrer" : undefined}>
          <span className="social-glyph" aria-hidden="true">{link.kind === "email" ? "@" : "↗"}</span><span><strong>{link.label}</strong><small>{link.kind || "Open link"}</small></span><span className="social-arrow" aria-hidden="true">↗</span>
        </a>
      ))}</div> : <div className="empty-links"><span aria-hidden="true">✳</span><h3>Your links, your call.</h3><p>No contact or social links have been supplied. Add only the destinations you want to share in <code>content/links.json</code>.</p></div>}
      <div className="privacy-note"><span aria-hidden="true">◉</span><span>Only links explicitly added to the content files are shown here.</span></div>
    </div>
  );
}

function LabView({ onSelect }: { onSelect: (kind: "lab", item: Lab) => void }) {
  return (
    <div className="section-view">
      <ViewHeading eyebrow="05 — TRY IT YOURSELF" title="A curious little lab." description="Self-contained experiments to poke, play with, and learn from." />
      {labs.length ? <div className="lab-list">{labs.map((lab, index) => (
        <button className="lab-card" key={lab.id} onClick={() => onSelect("lab", lab)}>
          <span className="lab-index">LAB / {String(index + 1).padStart(2, "0")}</span><span className="lab-icon" aria-hidden="true">⌘</span>
          <strong>{lab.title}</strong><span className="lab-summary">{lab.summary}</span>
          <span className="tag-row">{lab.tags?.map((tag) => <em key={tag}>{tag}</em>)}</span>
          <span className="lab-launch">Open experiment <span aria-hidden="true">↗</span></span>
        </button>
      ))}</div> : <EmptyState title="The lab is quiet for now" copy="Add self-contained demos under content/labs/." />}
      <p className="section-footnote"><span aria-hidden="true">↳</span> Labs run as independent static pages and can be opened directly.</p>
    </div>
  );
}

function ViewHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="view-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div>;
}
function experienceDate(date: string) {
  if (date === "present") return "Present";
  const [year, month] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-SG", { month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}
function experienceRange(experience: Experience) {
  return `${experienceDate(experience.startDate)} – ${experienceDate(experience.endDate ?? "present")}`;
}
function EmptyState({ title, copy }: { title: string; copy: string }) {
  return <div className="empty-state"><span aria-hidden="true">↗</span><strong>{title}</strong><p>{copy}</p></div>;
}

function DetailView({ detail, onClose }: { detail: NonNullable<Detail>; onClose: () => void }) {
  const { kind, item } = detail;
  const heading = kind === "project" || kind === "lab" ? item.title
    : kind === "experience" ? item.role
      : kind === "school" ? item.institution : item.name;
  return (
    <article className="detail-view">
      <button className="back-button" onClick={onClose}><span aria-hidden="true">←</span> Back to {sectionLabels[kind === "project" || kind === "experience" ? "work" : kind === "school" ? "school" : kind === "certification" ? "certifications" : "lab"]}</button>
      <p className="eyebrow">DETAIL VIEW <span aria-hidden="true">/</span> {kind.toUpperCase()}</p>
      <h2>{heading}</h2>
      {kind === "project" && <ProjectDetail project={item as Project} />}
      {kind === "experience" && <ExperienceDetail experience={item as Experience} />}
      {kind === "school" && <SchoolDetail entry={item as SchoolEntry} />}
      {kind === "certification" && <CredentialDetail credential={item as Certification} />}
      {kind === "lab" && <LabDetail lab={item as Lab} />}
    </article>
  );
}
function ExperienceDetail({ experience }: { experience: Experience }) {
  return <>
    <p className="detail-lead">{experience.role} · {experience.organization}</p>
    <p className="detail-body">{experience.summary}</p>
    <DetailField label="Dates" value={experienceRange(experience)} />
    <DetailField label="Type" value={experience.category} />
    {experience.location && <DetailField label="Location" value={experience.location} />}
    {experience.highlights.length ? <div className="experience-highlights">
      <h3>What I worked on</h3>
      <ul>{experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
    </div> : null}
    {experience.skills?.length ? <div className="detail-tags">{experience.skills.map((skill) => <span key={skill}>{skill}</span>)}</div> : null}
  </>;
}
function ProjectDetail({ project }: { project: Project }) {
  return <>
    <p className="detail-lead">{project.summary}</p>
    <div className="detail-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
    <DetailField label="The problem" value={project.problem} /><DetailField label="My role" value={project.role} />
    {project.stack?.length ? <DetailField label="Built with" value={project.stack.join(" · ")} /> : null}
    <DetailField label="What I learned" value={project.lessons} />
    {(project.repositoryUrl || project.demoUrl) && <div className="detail-actions">
      {project.repositoryUrl && <SafeLink href={project.repositoryUrl} label="Repository" />}
      {project.demoUrl && <SafeLink href={project.demoUrl} label="Live demo" />}
    </div>}
    {project.cover && <img className="detail-image" src={assetUrl(project.cover)} alt={`${project.title} cover`} onError={(event) => { event.currentTarget.hidden = true; }} />}
    {project.demoPath && <div className="embed-wrap"><h3>Try the demo</h3><iframe title={`${project.title} interactive demo`} src={assetUrl(project.demoPath)} loading="lazy" /><p className="embed-fallback">If the preview does not load, open the demo directly.</p><a href={assetUrl(project.demoPath)}>Open demo directly ↗</a></div>}
  </>;
}
function SchoolDetail({ entry }: { entry: SchoolEntry }) {
  return <>
    <p className="detail-lead">{entry.program}</p><p className="detail-body">{entry.summary}</p>
    <DetailField label="Dates" value={[entry.startDate, entry.endDate].filter(Boolean).join(" — ")} />
    {entry.coursework?.length ? <DetailField label="Coursework" value={entry.coursework.join(" · ")} /> : null}
    {entry.awards?.length ? <DetailField label="Awards" value={entry.awards.join(" · ")} /> : null}
  </>;
}
function CredentialDetail({ credential }: { credential: Certification }) {
  return <>
    <p className="detail-lead">{credential.issuer}</p><p className="detail-body">{credential.summary}</p>
    <DetailField label="Issued" value={credential.date} /><DetailField label="Credential ID" value={credential.credentialId} />
    {credential.verificationUrl && <div className="detail-actions"><SafeLink href={credential.verificationUrl} label="Verify credential" /></div>}
    {credential.badge && <img className="credential-preview-image" src={assetUrl(credential.badge)} alt={`${credential.name} badge`} onError={(event) => { event.currentTarget.hidden = true; }} />}
    {credential.certificate && <div className="embed-wrap certificate-preview"><h3>Certificate preview</h3><object data={assetUrl(credential.certificate)} type="application/pdf" aria-label={`${credential.name} PDF certificate`}><p>Preview unavailable. <a href={assetUrl(credential.certificate)}>Download or open the certificate ↗</a></p></object><p className="embed-fallback">If the preview is unavailable, use the direct link.</p><a href={assetUrl(credential.certificate)}>Open certificate directly ↗</a></div>}
  </>;
}
function LabDetail({ lab }: { lab: Lab }) {
  const path = assetUrl(lab.path);
  return <>
    <p className="detail-lead">{lab.summary}</p>
    {lab.audience && <p className="lab-audience"><span aria-hidden="true">✳</span> {lab.audience}</p>}
    <div className="embed-wrap lab-embed"><h3>Interactive demo</h3><iframe title={`${lab.title} interactive lab`} src={path} loading="lazy" /><p className="embed-fallback">If the embedded lab is unavailable, open the standalone page.</p><a href={path} target="_blank" rel="noreferrer">Open this lab in a new tab ↗</a></div>
  </>;
}
function DetailField({ label, value }: { label: string; value?: string }) {
  return value ? <div className="detail-field"><span>{label}</span><p>{value}</p></div> : null;
}
function SafeLink({ href, label }: { href: string; label: string }) {
  return <a className="detail-link" href={href} target={external(href) ? "_blank" : undefined} rel={external(href) ? "noreferrer" : undefined}>{label} <span aria-hidden="true">↗</span></a>;
}

export default App;
