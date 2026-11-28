# Third-Party Notices

The [MIT License](LICENSE) (Copyright (c) 2025 ShadowNoir) covers the original source code, design and documentation of MeetingTZ. **It does not grant any rights to third-party material**, which stays under its own terms. This file records what is known about that material.

## Fonts

| Font | How it is used | License | Status |
|---|---|---|---|
| Inter | Loaded at runtime from Google Fonts (`index.html`). Not bundled in this repository. | SIL Open Font License 1.1 | Fine to reference. Anyone who self-hosts it must follow the OFL. |
| Spectral | Named in `tailwind.config.js` as the display font but never loaded, so browsers fall back to Georgia / generic serif. | SIL Open Font License 1.1 | Not distributed. |

Google Fonts requests send visitors' IP addresses to Google. Self-host the font if that matters for your deployment.

## Icons

The inline SVG icons (for example the clock logo and several UI glyphs) appear to come from [Heroicons](https://github.com/tailwindlabs/heroicons) (MIT License, Copyright (c) Tailwind Labs, Inc.). The original source of each icon was not recorded, so other open icon sets may be involved. `public/favicon.svg` reuses the clock icon path.

The MIT License requires that the copyright and permission notice accompany copies or substantial portions of the licensed work. The Heroicons license text is available at <https://github.com/tailwindlabs/heroicons/blob/master/LICENSE>.

## Images

The repository contains no third-party photographs, illustrations or logos. The only images are the screenshots in `docs/screenshots/`, captured from this application with fictional demonstration data, and `public/favicon.svg`.

## Dependencies

Dependencies are installed from npm and are not vendored. A scan of the installed production dependency trees found only permissive licenses:

- Frontend (36 packages): MIT.
- Backend (101 packages): MIT, ISC, BSD-2-Clause, BSD-3-Clause and Apache-2.0.

Development tooling (Vite, TypeScript, Tailwind CSS, ESLint and others) is not shipped in the production build. Each package keeps its own license in `node_modules`.

## Demonstration content

The testimonials on the home page, the Pro plan pricing and the checkout flow are fictional demonstration content, not real customers or a real commercial service.
