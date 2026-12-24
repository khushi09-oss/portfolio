# Portfolio

Khushi Sahni's ML engineering portfolio. The name types itself out, then shrinks into the corner while six projects settle into a numbered rail. Each project gets a chapter of real app screens on phones or laptops, and a case study that grows out of its link. Mochi, an original blob, walks the page: it hops between chapters, does a trick for each project, plays with the screens and naps when you stop scrolling.

## Run

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite and scroll. Each chapter (Journal Corner, hapaxy, Tiny Town, GitHub MCP, GaliLearn, Inkfield) links to the live app or code, and **How I built it** opens its case study. Tap Mochi's "peek inside?" bubble for the same thing. About opens a notes window with experience, skills and contact. Search (Ctrl K or ⌘K) finds projects by what they do and jumps to pages and links. Add `?intro=off` to skip the name intro; it plays once per visit.

## What runs

- React and TypeScript render every page as static markup. The scroll motion and Mochi live in `src/motion.ts`, plain DOM code that attaches after render and cleans up on each route change. There is no backend, no account and no analytics.
- With reduced motion turned on, there is no intro, every sticker is already placed, every screen is settled and Mochi stays still. Without JavaScript the chapters, screens and case studies still read in full.
- Screens are real captures of each app, served as WebP in more than one size so the browser picks a sharp one for the screen.
- Inter and Fraunces are self-hosted from `public/fonts/`; the page makes no requests to font services.
- Contact shows the email address with a copy button, plus email, GitHub and LinkedIn links.

## Routes and static pages

`/` is the home page, `/project/<id>` a case study, and `/about` and `/contact` open the notes window on the matching note. Old links still work: `/work/<id>` opens the matching project, and `/projects`, old `#` links and the retired `/lab` page go home.

The build prerenders every page to static HTML with its own title, description, canonical URL and social image, so pages read without JavaScript. Navigation uses the browser history API with View Transitions where supported, and Back/Forward restores the scroll position and the link you came from. Set `SITE_URL` when building for another domain. Project IDs must be unique lowercase slugs; the build rejects anything else.

```mermaid
flowchart LR
  Content[Typed project data] --> Home[Home chapters and rail]
  Content --> Pages[Case studies]
  Routes[Typed routes] --> Navigation[History, focus and scroll restoration]
  Navigation --> Shell[App shell]
  Shell --> Home
  Shell --> Pages
  Shell --> Motion[Scroll motion and Mochi]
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

Current verification: 6 unit tests and 19 Chromium browser tests pass. They cover the once-per-visit intro, Mochi's sticker and case-study bubble, case studies and return links, search, reduced motion, legacy links, automated accessibility on home, two case studies, About and Contact, pages without JavaScript, layouts from 320 to 1440px, image selection and email copying. Safari, Firefox and real phones have not been tested.

## Edit

- Project content and screens: `src/data.ts`, images in `public/projects/`
- Home chapters and rail: `src/Home.tsx`, phone and laptop frames in `src/Devices.tsx`
- Scroll motion and Mochi's tricks: `src/motion.ts`; stickers and Mochi's drawing: `src/art.ts`
- Case studies: `src/ProjectPage.tsx`
- About and Contact notes: `src/AboutPage.tsx`; search: `src/Search.tsx`
- Shell, header and footer: `src/App.tsx`; all styles: `src/styles.css`
- Routes and navigation: `src/routes.ts`, `src/usePortfolioNavigation.tsx`
- Static HTML and metadata: `scripts/prerender.mjs`, `src/page-metadata.ts`, `public/social/portfolio.svg`

The site builds to `dist/` for static hosting over HTTPS. Font licenses ship in `public/licenses/`.
