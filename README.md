# Portfolio photo booth

Khushi Sahni's ML engineering portfolio, built as a pink photo-sticker booth. Pick a project strip and the booth counts down, flashes and prints that project's real app screens. Each project also has its own page with the story behind it.

## Run

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose a strip in the booth (Journal Corner, hapaxy, Tiny Town, GitHub MCP, GaliLearn or Inkfield) to swap the photos, then open the live app or code, or choose **How I built it** for the full project page. Work, About and Contact are always in the header. The sun/moon switch changes between the day booth and the evening booth.

## What runs

- React and TypeScript render the booth, project strip cards, project pages, About and Contact, and the day/night theme. There is no backend, no account and no analytics.
- The booth countdown is plain CSS and React state. With reduced motion turned on, strips swap at once with no countdown or flash. On phones the photos sit in a horizontal snap row.
- Booth photos are real captures of each app, served as WebP in more than one size so the browser picks a sharp one for the screen.
- Contact shows the email address with a copy button, plus email and LinkedIn links.

## Routes and static pages

`/` is the booth, `/project/<id>` a project page, and `/about` and `/contact` the profile pages. Old links still work: `/work/<id>` opens the matching project, and `/projects`, old `#` links and the retired `/lab` page go to the booth.

The build prerenders every page to static HTML with its own title, description, canonical URL and social image, so pages read without JavaScript. Navigation uses the browser history API with View Transitions where supported, and Back/Forward restores the scroll position and the link you came from. Set `SITE_URL` when building for another domain. Project IDs must be unique lowercase slugs; the build rejects anything else.

```mermaid
flowchart LR
  Content[Typed project data] --> Booth[Booth and strip cards]
  Content --> Pages[Project pages]
  Routes[Typed routes] --> Navigation[History, focus and scroll restoration]
  Navigation --> Shell[App shell and theme]
  Shell --> Booth
  Shell --> Pages
  Content --> Build[Prerendered HTML and metadata]
  Build --> Hosting[Static files]
```

## Private project concepts

Optional interface concepts need matching local files at `.private-previews/<project-id>/document.json` and explicit enablement through `VITE_ENABLE_PRIVATE_PREVIEWS=true` or an enabled manifest in that ignored directory. Setting the flag to `false` always turns them off. These files are ignored by Git. The public build and GitHub CI turn the feature off and check that private assets stay out of the source and the output.

Concepts are fetched as JSON and rendered in a script-only sandboxed frame with no access to the parent page. The parent accepts bounded height messages from that frame only.

## Verify

```sh
npm run check
npx playwright install chromium --only-shell
npm run test:browser
```

`npm run check` runs lint, unit tests and the production build. If a local `.private-previews` manifest is enabled without its files, build with `VITE_ENABLE_PRIVATE_PREVIEWS=false`. Browser tests start a production preview on port 5178; set `PORTFOLIO_BASE_URL` to test an existing preview instead. On Linux, install browser dependencies with `npx playwright install chromium --with-deps --only-shell`.

Current verification: 6 unit tests and 19 Chromium browser tests pass. They cover the booth countdown and reduced motion, legacy links, visited stamps and return links, automated accessibility in both themes, pages without JavaScript, layouts from 320 to 1440px, image selection and email copying. Safari, Firefox and real phones have not been tested.

## Edit

- Project content and screens: `src/data.ts`, images in `public/projects/`
- Booth and strip cards: `src/Booth.tsx`, `src/booth.css`
- Project pages and links: `src/ProjectPage.tsx`, `src/ProjectActions.tsx`
- About and Contact: `src/ProfilePage.tsx`
- Shell, header and theme: `src/App.tsx`, `src/styles.css`
- Routes and navigation: `src/routes.ts`, `src/usePortfolioNavigation.tsx`
- Static HTML and metadata: `scripts/prerender.mjs`, `src/page-metadata.ts`, `public/social/portfolio.svg`

The site builds to `dist/` for static hosting over HTTPS. Font licenses ship in `public/licenses/`.
