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
npm audit --audit-level=high
```

`npm run verify` runs ESLint, strict TypeScript checks, a production build, and
the Playwright suite against the production server. Playwright covers Chromium,
Firefox, and WebKit.

## Browser contracts

The automated suite protects:

- the hero from `1024x600` through wide desktop layouts;
- portrait layouts from `320x568` through `430x932`;
- narrow landscape layouts and text enlarged to 200%;
- keyboard access, focus restoration, reduced motion, and scroll reachability;
- WCAG AA contrast and critical or serious axe findings on home and 404 pages;
- Forge, Lens, and Tracer tabs, topic previews, screenshot navigation, and
  lightboxes;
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

Next.js 15 currently declares a Sharp version range below the patched 0.35
release. The package override keeps Sharp on `0.35.3`; retain it until the
framework dependency accepts a patched version directly. The image-delivery
test exercises the optimizer and verifies WebP output in every browser project.

## Public assets

Forge, Lens, and Tracer screenshots contain demonstration data only. PNG files
retain color profiles where needed but no author, location, device, EXIF, XMP,
or text metadata. Technology icons and local fonts are mapped to their license
records in [the third-party asset register](THIRD_PARTY_ASSETS.md).
