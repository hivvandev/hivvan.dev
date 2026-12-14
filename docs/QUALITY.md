# Quality checks

This portfolio is a statically rendered Next.js application. It has no forms,
authentication, user-provided content, environment variables, or external
runtime services.

## Release gate

Run the locked installation and complete verification with Node.js 24 and npm
11:

```bash
npm ci
npm run verify
npm audit --omit=dev --audit-level=high
```

`npm run verify` runs ESLint, strict TypeScript checks, a production build, and
the Playwright suite against the production server. Playwright covers Chromium,
Firefox, and WebKit. The blocking dependency audit covers the packages shipped
with the application. Run `npm audit` separately when changing development
tooling, and review its recommendations before applying them; forced fixes can
introduce incompatible framework versions.

## Browser contracts

The automated suite protects:

- the hero from `1024x600` through wide desktop layouts;
- portrait layouts from `320x568` through `430x932`;
- narrow landscape layouts and text enlarged to 200%;
- keyboard access, focus restoration, reduced motion, and scroll reachability;
- WCAG AA contrast and critical or serious axe findings on home and 404 pages;
- technical tabs, topic previews, screenshot navigation, and lightboxes for
  Purchase Reconciliation, Forge, Lens, and Tracer;
- server-rendered content, metadata, redirects, public assets, and 404 behavior;
- production security headers and the approved image-quality path;
- browser console warnings, page errors, and failed first-party requests.

Tests assert visible behavior and accessibility contracts. They do not use
screenshot snapshots as the only evidence for layout correctness.

## Delivery constraints

The production Content Security Policy allows inline framework bootstrap
scripts because nonce-based scripts would require dynamic rendering. Inline
event handlers, frames, workers, media, and objects remain blocked. Revisit the
policy before introducing user-controlled content or changing the rendering
model.

The package overrides keep Sharp on `0.35.5` and PostCSS on `8.5.30`. Next.js
15.5.29 accepts the pinned Sharp release, while the PostCSS pin resolves
`source-map-js` to `1.2.2`. Review both overrides when updating Next.js. The
image-delivery test exercises the optimizer and verifies WebP output in every
browser project.

## Public assets

Project screenshots contain demonstration data only. PNG files
retain color profiles where needed but no author, location, device, EXIF, XMP,
or text metadata. Technology icons and local fonts are mapped to their license
records in [the third-party asset register](THIRD_PARTY_ASSETS.md).
