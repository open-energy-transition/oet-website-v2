# OET website: technical overview

## Summary

The new OET website is built and deployed, but it has not replaced the old one. [www.openenergytransition.org](https://www.openenergytransition.org) still serves the old site, and the new one is at [oet-web.vercel.app](https://oet-web.vercel.app) with indexing off.

## Repositories and branches

There is one active repository, [open-energy-transition/oet-website-v2](https://github.com/open-energy-transition/oet-website-v2) (public). It holds both applications; all work goes through pull requests to `v3`.

| Repository | Role | State |
| --- | --- | --- |
| open-energy-transition/oet-website-v2 | New website and CMS on `v3`; old site on `main` | Active |
| muharyman/oet-website-v2 | Fork used before the move to the organisation | Frozen since 12 November, not archived |
| open-energy-transition/oet-website | First website | Archived |

| Branch or folder | What it holds |
| --- | --- |
| `v3` | Production branch of the new site: `web/` and `cms/` |
| `main` | Default branch: the old Next.js and Payload app, last commit 9 September |
| `web/` | Public site: Astro 7, Tailwind 4, TypeScript strict, no client framework |
| `cms/` | Payload 3.90 on Next 16: admin panel, REST API, data model and migrations |

The repository has 49 branches. 27 pull requests have been merged to `v3`.

## Architecture and hosting

The website is static and has no database access: each build reads the CMS over REST and downloads its media.

```mermaid
flowchart LR
  editors[Editors<br/>Payload admin] --> cms[oet-cms, Vercel fra1<br/>Payload on Next.js<br/>Admin and REST API]
  cms --> db[(Neon Postgres<br/>Content and users)]
  cms --> blob[(Vercel Blob<br/>Media files, public)]
  cms -- "publish: deploy hook" --> web[oet-web, Vercel<br/>Astro, 91 static pages<br/>On demand: open roles, draft previews]
  web -- "build: content and media" --> cms
  web -- reads --> greenhouse[Greenhouse<br/>Public job board API]
  web --> visitors[Visitors<br/>Analytics after consent]
```

Both projects are in the Vercel team `openenergytransition` (Pro) and deploy from `v3`. The old site is a third project, `oet-website-v2`.

- **Publishing:** saving published content calls a deploy hook that rebuilds `oet-web`. Media uploads do not trigger a build.
- **Migrations:** `oet-cms` runs `pnpm migrate` before each build; 14 migrations exist.
- **Previews:** `oet-web` previews read the production CMS. `oet-cms` previews are skipped because they would share the production database.
- **Roles:** admin, editor and a preview user with an API key.

Content today: 54 team members, 54 partners, 31 published projects, 21 publications, 19 tools, 7 departments, 6 services, 5 events and 421 media files.

## External services

| Service | Used for | Behaviour |
| --- | --- | --- |
| Greenhouse | Open roles on the career page | Read at build and on each visit, cached five minutes. A failed visit keeps the last build's list; a failed build stops |
| Google Analytics | Visitor statistics | Loads only after consent. The id is set in the CMS |

## Working on the project

### Local development

On first setup, copy each app's `.env.example` to `.env` and install dependencies with `pnpm install` in both `cms/` and `web/`. Configure the CMS to use local Postgres and point the frontend at the local CMS.

1. In `cms/`, start Postgres with `docker compose up -d`. For a new local database, run `pnpm migrate` and `pnpm seed` to create the schema and admin account. Follow the [content setup](cms/README.md#seeding) before starting the website. Start Payload with `pnpm dev` and open `http://localhost:3000/admin`. [CMS setup and environment variables](cms/README.md)
2. In a second terminal, run `pnpm dev` from `web/` and open `http://localhost:4321`. Reload the page to see content edits. Restart the Astro dev server after adding or replacing media. [Web setup and media handling](web/README.md)

### How to verify a change

- **Frontend.** Run `pnpm check` and `pnpm build` in `web/` with the local CMS running. Open the affected page in the pull request's `oet-web` preview to check it against published content.
- **CMS.** Run `pnpm check` in `cms/`. For a schema change, apply the migration to a disposable local Postgres database with `pnpm migrate` before starting Payload. Edit and save an affected record in the local admin, then check the result on the local frontend. CMS previews are disabled, so the web preview cannot verify a proposed CMS change.

## Review checklist

- [ ] Review the merged pull requests #151 to #159
- [ ] Agree on the redirect list and who owns it
- [ ] Re-enable backups and set up one for the new database
- [ ] Protect `v3` and add checks for pull requests
- [ ] Decide how the domain switches and when indexing turns on
- [ ] Decide what happens to `main`, the fork and the old Vercel project
- [ ] Accept or change how emails are protected in the API
