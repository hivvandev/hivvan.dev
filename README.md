# hivvan.dev

Personal portfolio for Héctor Vargas. The site presents four projects:
Purchase Reconciliation, Forge, Lens, and Tracer. Each pairs a screenshot
viewer with technical notes and a summary of the stack.

## Runtime

- Node.js 24
- npm 11
- Next.js 15 App Router
- React 18
- Anime.js for isolated interface motion
- Playwright for production browser checks

The application does not require environment variables or external services.

## Local development

Install the locked dependency tree and start the development server:

```bash
npm ci
npm run dev
```

The site is available at `http://localhost:3000` by default.

## Verification

Run the complete local release gate before committing or deploying:

```bash
npx playwright install chromium firefox webkit
npm run verify
npm audit --omit=dev --audit-level=high
```

The browser install is required once for each Playwright version. The verify
command runs ESLint, strict TypeScript checks, a production test build and the
Chromium, Firefox, and WebKit suite. The audit checks the dependencies shipped
with the application. A standalone production build remains available through
`npm run build`.

## Project structure

```text
app/                 App Router entrypoints, metadata, fonts and page styles
components/home/     Home-page composition and isolated interactive components
lib/                 Portfolio content and site metadata
public/              Project captures and technology icons
tests/e2e/           Production browser tests
docs/                Quality contracts and third-party asset records
```

Static copy and project data belong in `lib/home.ts`. Site-wide identity and
contact endpoints belong in `lib/site.ts`. `HomePage.tsx` composes page sections,
while `PortfolioProjectFeature.tsx` owns the shared project structure. Client
Components are limited to behavior that requires browser state or animation
lifecycle management.

## Deployment

Vercel detects the Next.js application automatically. The project-level
`vercel.json` keeps dependency installation on `npm ci`; use the repository
root as the project root, keep Node.js on `24.x`, and retain the default
`npm run build` command.

The maintained browser, accessibility, security, and delivery contracts are
summarized in [the quality checks](docs/QUALITY.md).

## License

The portfolio source is available under the [MIT License](LICENSE).
See the [asset register](docs/THIRD_PARTY_ASSETS.md) for icon and font
licenses and the background photograph in the Purchase Reconciliation screenshots.
