# Josef Personal Portfolio

**Status:** Approved by the user  
**Project type:** Frontend-only static website

## Goal

Create a responsive personal portfolio that presents work, education, certifications, contact links, and interactive learning demos. Visitors can explore a 3D hub of objects related to each section, follow a smoothly gliding spotlight on a guided tour, or use a clear 2D alternative.

## Proposed implementation

- **Frontend:** React with TypeScript, using a static-site-friendly build.
- **3D hub:** A small CSS scene with section-themed objects (profile orb, project cards, book, medal, linked rings, and lab flask). Selecting a topic glides a spotlight to it and opens its content in a side panel; a guided tour focuses each topic without moving the camera or objects.
- **Accessible alternatives:** Provide keyboard-operable navigation, a 2D mode, and reduced-motion behavior. Keep the content and section navigation usable if 3D is unavailable.
- **Content:** Load profile and section data from version-controlled JSON and folders. Do not add a database, authentication, or runtime content-management service.
- **Labs:** Host each lab as a self-contained static page and embed it from its lab detail view. Provide a direct link if embedding is unavailable.
- **Hosting:** Keep deployment provider undecided; the generated site should be deployable as static assets.

React, TypeScript, and the 3D implementation approach are proposed defaults, not user-confirmed choices.

## Visitor experience

1. **Hub / Home:** Name, short introduction, avatar or 3D centerpiece, and actions for Take the Tour, Search, 2D Mode, and Contact. Include direct links to all sections.
2. **Work:** Project cards with cover, title, tags, summary, and repository/demo links. Project details can include problem, role, stack, screenshots, optional embedded demo, and lessons learned. Feature selected projects prominently in the hub.
3. **School:** Education and course timeline, with optional coursework, awards, transcript, or detail views.
4. **Certifications:** Badge wall showing issuer, date, credential ID, and verification link. Include an optional certificate preview or downloadable file.
5. **Links / Contact:** A shareable link hub for GitHub, LinkedIn, email, resume, and other supplied social links; QR code is optional.
6. **Learning Lab:** Independent interactive demos, simulations, quizzes, or explainers. Lab examples include an algorithm visualizer, physics toy, API playground, and audience-level toggle.

## Content-as-code workflow

Adding or updating content should normally require only adding or editing files and committing them:

```text
content/
  profile.json
  links.json
  projects/
    <project-id>/
      meta.json
      cover.png
      demo/                 # optional static demo
  school/
    <school-id>/
      meta.json
  certifications/
    <certification-id>/
      meta.json
      cert.pdf              # optional
      badge.png             # optional
  labs/
    <lab-id>/
      meta.json
      index.html
```

Define and validate the JSON shapes for profile, links, projects, school entries, certifications, and labs. Treat optional media and demo files as optional, and show a useful fallback when they are absent. Content should be rendered from these files rather than duplicated in page components.

## Scope and acceptance criteria

- All six sections are reachable from the hub and work in both 3D and 2D navigation.
- Section objects highlight on hover/focus, open their associated content on selection, and a smooth spotlight visits them in a consistent tour order with a way to stop or exit.
- Project, school, certification, link, and lab entries are generated from content files; adding an entry in the documented format does not require editing section components.
- Project and certificate links are optional and only shown when supplied. Embedded demos and previews have direct-link fallbacks.
- The site is responsive, keyboard-operable, and usable with reduced motion and without WebGL.
- Search can find the supplied portfolio content and navigate to the matching section or item.
- Build and content validation fail clearly for malformed required data; optional missing assets do not break the site.

## Delivery sequence

1. Establish the static frontend and typed content models/validation.
2. Implement shared layout, responsive navigation, and 2D section views.
3. Build the themed 3D objects, spotlight transitions, section panels, guided tour, and accessibility fallbacks.
4. Add content-driven detail views, search, project demos, certificate previews, and labs.
5. Add representative sample content, document the add-by-commit workflow, and verify build, content validation, keyboard access, reduced-motion behavior, and mobile layout.

## Out of scope

- Server-side APIs, databases, sign-in, and user-submitted content.
- A hosted CMS or deployment-provider-specific infrastructure.
- Producing real portfolio copy, credentials, images, or lab content not supplied by the owner.
