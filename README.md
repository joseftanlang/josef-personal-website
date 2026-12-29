# Josef Tan’s portfolio

A static React + TypeScript portfolio. Its six section-themed objects form a lightweight CSS 3D scene, with a soft spotlight that glides to the selected topic. No WebGL, backend, database, authentication, CMS, or external runtime service is required. A 2D view, keyboard navigation, and reduced-motion support keep the same sections and content available without continuous animation.

## Run and verify

```sh
npm install
npm run dev
npm test
npm run validate-content
npm run build
npm run preview
```

`npm run build` validates every content record, type-checks the application, builds `dist/`, then copies self-contained lab pages and optional local media into the static output. Serve the `dist/` directory from any static file host; no hosting provider is assumed. The Vite dev server is configured for iframe previews (`host: true`, allowed hosts, and a non-strict port).

## Add content by commit

Create a folder and `meta.json`; the project, experience, school, credential, and lab lists are loaded from folder globs, so adding an entry does not require editing a React section component. Run `npm run validate-content` before committing. IDs must match their containing folder names and must be unique in their section.

```text
content/
  profile.json
  links.json
  projects/<project-id>/meta.json
  experience/<experience-id>/meta.json
  school/<school-id>/meta.json
  certifications/<credential-id>/meta.json
  labs/<lab-id>/meta.json
  labs/<lab-id>/index.html
```

- `profile.json`: `name`, `eyebrow`, `headline`, `intro`, optional `location`/`avatar`, categorized `skills`, and all five section records (`work`, `school`, `certifications`, `links`, `lab`). Put shared profile photos in `public/` (for example `public/images/news_photo.png`) and set `avatar` to `/images/news_photo.png`; it appears in the header and profile orb and is used as the site icon.
- `links.json`: `{ "links": [{ "label": "...", "url": "https://…", "kind": "..." }] }`. It may stay empty. Only add contact and social destinations you actually want to publish.
- Project metadata requires `id`, `title`, `summary`, and `tags`. Optional details include `featured`, `problem`, `role`, `stack`, `lessons`, `repositoryUrl`, `demoUrl`, `cover`, and `demoPath`. Link/image values may be relative local paths or `http(s)` URLs. Store local project media under its project folder and use a path such as `content/projects/<project-id>/cover.png`. Missing optional media is not a build error; cards use a designed fallback.
- Experience metadata requires `id`, `role`, `organization`, `category` (`Leadership`, `Internship`, or `Volunteer`), `startDate` (`YYYY-MM`), and `summary`. `endDate` may be a `YYYY-MM` value or `present`; `highlights`, `skills`, and `location` are optional.
- School metadata requires `id`, `institution`, `program`, and `summary`; dates, coursework, and awards are optional.
- Credential metadata requires `id`, `name`, and `issuer`. Date, credential ID, verification URL, badge, certificate PDF, and summary are optional. Local files belong in the credential folder and paths can be written as `content/certifications/<credential-id>/badge.png` or `.pdf`.
- Lab metadata requires `id`, `title`, `summary`, and a safe local `path` to its standalone page, normally `labs/<lab-id>/index.html`. Keep each lab's HTML, CSS, and JavaScript self-contained in its folder. Detail views embed it and also provide a direct link.

The profile and experience records are populated from the supplied resume. The LinkedIn URL is included as a contact link; no profile details are inferred from it. The sorting playground is a functional sample lab. Only add contact details and external profile links you want to publish.

## Accessibility and interaction

- On wide screens, the portfolio scene and section content scroll independently without visible scrollbars; compact layouts use normal page scrolling.
- Each section-themed object is a button, also listed in regular navigation and quick links. Keyboard focus and hover identify the topic.
- In 3D view, layered CSS objects suggest a profile orb, project cards, an open book, a medal, linked rings, and a lab flask. The objects stay still while the spotlight glides between them.
- Choose **2D view** for flattened objects, or use the normal content navigation if CSS transforms are unavailable.
- The system's `prefers-reduced-motion` choice is respected; the motion control also reduces transitions. The guided tour can be stopped at any time.
- Search is available in the panel; press **Ctrl+K** or **⌘K** to focus it. Escape clears the search.
- The hub/content layout stacks for narrow screens. Detail previews have direct-link fallbacks.
