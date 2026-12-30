# Bikki Bhushan · Portfolio

[Visit the live portfolio](https://bikki-portfolio-seven.vercel.app/)

A single React and Vite page with a front-facing Three.js desk and a scrolling résumé. The notes, menu, dialogs, and résumé use the same profile. The rendered desk remains clickable if WebGL is unavailable.

![Bikki Bhushan’s desk](public/social.png)

## Local preview

Use Node.js 22.12 or later. From this folder, run the following commands.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5174
```

Open [the local portfolio](http://127.0.0.1:5174/). Select a note or scroll down. Pull or click the bulb to change the theme. Arrow keys move between open sheets, and Escape returns to the previous control.

## Editing

- Edit the name, bio, dates, projects, skills, contacts and links in `src/profile.js`. Use `YYYY-MM`, a year alone, or `present` for dates. Empty sections disappear from navigation and the page.
- The approved download lives in `public/`. The page, download and structured data include the supplied contact information. Replace the public PDF when updating the résumé.
- To use a new portrait, place a square image in `public/` and set `portrait` to its path beginning with a slash. Project entries accept `image`, `imageAlt`, `url` and `repository`.
- If the domain changes, update `siteUrl` in `src/profile.js` and the live link above. The build generates the canonical link, social preview URLs, sitemap and `robots.txt` from that address.
- Run `npm run artwork` after changing the scene, printed content or profile identity. The script renders both fallback images, the corresponding note positions and the social card.

The furniture, props, panda model and illustrated print adapt the provided studio reference at revision `14ce639`. The site does not depend on another checkout or external font services.

## Testing and deployment

```sh
npx playwright install chromium
npm test
npm run preview
```

The test command builds the production site and runs Playwright against it. The suite exercises both themes, phone input, the six sheets, keyboard navigation, the PDF download, motion preferences, WebGL failure and scroll restoration. Test screenshots go to `test-results/`. Chromium is also used for `npm run artwork`.

To build without running tests, run `npm run build`. Serve the contents of `dist/` at the root of a static host. The `_headers` file enables long-lived caching for fingerprinted assets on hosts that support it.
