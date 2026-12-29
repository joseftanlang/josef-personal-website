# Static project verification hand-off

This approved scope is a frontend-only static site; there is no backend or live API integration to perform.

- **Frontend folder:** repository root
- **Install:** `npm install`
- **Development:** `npm run dev`
- **Build:** `npm run build` (includes content validation and TypeScript check)
- **Tests:** `npm test`
- **Static output:** `dist/`
- **Health/API routes:** none; static `dist/index.html` is the entry point.
- **API routes inventory:** none (no server/API by design).
- **Mock files to replace/delete:** none. Portfolio data is loaded from `content/**/*.json`; sample project, school, and credential data are visibly marked placeholders.
- **Labs:** self-contained HTML under `content/labs/<id>/`; copied to `dist/labs/<id>/` and linked from its detail view.
- **Database/migrations/connection variables:** none; do not add a database, migrations, seed data, authentication, or runtime content service.
- **Services:** one static React frontend (Essential); no enhancement services.

Run `npm test`, `npm run validate-content`, and `npm run build` to verify this hand-off. Do not wire a frontend to a backend or create migrations for this plan.
