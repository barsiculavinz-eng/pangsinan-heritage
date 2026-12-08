# Pangasinan Heritage

A responsive, independently branded educational tourism website devoted to Hundred Islands National Park in Alaminos City, Pangasinan. Built with HTML5, CSS3 and vanilla JavaScript. The generated website needs no database, Node.js server or framework on the hosting account.

## Open the finished website

Open `dist/index.html` in a browser, or use the local preview server:

```powershell
npm start
```

Visit **http://127.0.0.1:4173**. Stop the server with **Ctrl+C**. The optional map needs internet access; other assets are hosted locally. The `dist` folder is already built.

## Rebuild after editing

Use Node.js 22 or newer. On a fresh machine:

```powershell
npm ci
npm run build
npm start
```

The build generates 20 HTML pages, copies the optimized images and browser scripts, and includes local font and map-library assets. Node.js is only a development tool.

## Deploy on Hostinger

1. Open the intended website in Hostinger hPanel and open its **File Manager**.
2. Back up any existing website files before replacing them.
3. Open the website's `public_html` directory.
4. Upload `pangasinan-heritage-hostinger.zip` and extract it **directly inside `public_html`**. Alternatively, upload the **contents** of `dist`, including `.htaccess`.
5. Confirm that `public_html/index.html` and `public_html/assets/` exist. Do not leave them nested inside a `dist` folder.
6. Enable SSL for your domain and check the website over HTTPS.
7. Open the home page, a destination page, the gallery and visitor guide on your own phone. Confirm the optional map loads.

No PHP configuration, database, environment secrets or runtime package installation is required. Do not upload `node_modules`, `src`, `scripts`, `research` or `test-results` to `public_html`.

`.htaccess` supplies the index page, a custom 404 page, compression, asset caching and basic response headers. The supplied error-document path assumes the site is installed at the domain root. If using a subdirectory, adjust `ErrorDocument 404` accordingly.

### Add your domain to SEO metadata

Page-specific titles and descriptions are already included. Once you know the public domain, build with `SITE_URL` to add canonical URLs, Open Graph URLs/image metadata and a sitemap:

```powershell
$env:SITE_URL = 'https://your-actual-domain.com'
npm run build
Remove-Item Env:SITE_URL
```

Replace the example with the real domain. Upload the rebuilt `dist` contents, or recreate the ZIP:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/package.ps1
```

## What is included

- Home, history timeline, island explorer, activities, gallery, visitor guide, conservation, about, credits, privacy and 404 pages.
- Nine separately addressable destination profiles.
- Island search combined with category filters, result counts, empty state and reset.
- Ten activity profiles with safety disclosures and category filters.
- Fifteen gallery photographs, category filters, full-screen preview, previous/next buttons, keyboard arrows, Escape and touch swipes.
- Responsive navigation with active-page indication, a skip link and a back-to-top button.
- Optional Leaflet map with Lucap Wharf and national-park markers, pan and zoom.
- A registration-plus-boat cost estimate with validation and correct boat-size thresholds.
- Locally hosted fonts and optimized WebP images in two sizes.
- Descriptive alternative text, native dialog focus handling, reduced-motion support and print styles.

## Source structure

| Path | Purpose |
| --- | --- |
| `src/data.mjs` | Island/activity data, gallery captions, source links and verification date |
| `src/pages.mjs` | Page content templates |
| `src/components.mjs` | Shared layout, navigation, footer, cards and image helpers |
| `src/photos.json` | Photographer, source and license metadata |
| `public/assets/styles.css` | Design and responsive layouts |
| `public/assets/app.js` | Browser interactions; no framework |
| `public/assets/images/` | Deployment images |
| `public/.htaccess` | Hostinger/Apache deployment configuration |
| `scripts/build.mjs` | Static page generation and asset packaging |
| `scripts/serve.mjs` | Local development preview |
| `scripts/test.mjs` | Browser, link, image, layout and accessibility checks |
| `scripts/package.ps1` | Creates the Hostinger upload ZIP |
| `dist/` | Finished upload-ready website |
| `research/` | Source photo metadata, originals and rate-sheet evidence; not deployed |
| `test-results/` | Browser screenshots and test report; not deployed |

## Content verification and image rights

Sources were reviewed on **8 December 2026**. The visitor guide uses the official rate sheets **effective 1 September 2026**, not the older fee sheets still indexed online. Rates and contacts link directly to their sources. The city’s 2026 Citizen’s Charter is used for registration procedure and the separately identified refundable waste deposit.

The site is an **independent educational platform**, not an official government service or a booking provider. Current access, activity operation, eligibility and prices should be reconfirmed with the tourism office. The estimate excludes activities, equipment, accommodation, food, guide charges, discounts and deposits.

All 20 photographs are authentic park/Lucap photographs from Wikimedia Commons, with individual source and license links in `credits.html`. They were resized, converted to WebP and cropped by the layout. Retain their credits and applicable CC BY-SA/CC0 terms when redistributing or replacing assets.

**Image limitation:** Children’s Island, Lopez Island, Scout Island and Coral Garden use explicitly labeled photographs of the wider park because specifically identified, reusable images were not established for those four profiles. Several activity cards also use labeled setting photographs. Replace these only with accurately identified images for which you have usage permission; update `src/photos.json`, the captions and context flags together. No unrelated or generated destination photos are used.

Coral Garden is described as a marine viewing area, not a separate island. Scout and Old Scout are distinguished. Legends are not asserted as historical fact. The timeline identifies its historical sources and avoids inconsistent dates found in some summaries.

## Testing

```powershell
npm run build
npm test
```

The test script uses installed Chrome or Edge on Windows. Elsewhere, install Playwright Chromium once with `npx playwright install chromium`, or set `BROWSER_PATH` to your Chromium-based browser executable. It starts and stops its own local server if one is not already running.

Checks cover all generated pages, local links and anchor targets, image loading, desktop/mobile overflow, island search and empty state, gallery controls and focus restoration, activity filters, estimate validation, FAQs, map controls, mobile navigation and the 404 response. Six representative pages receive automated WCAG A/AA checks with axe. Automated accessibility checks supplement, rather than replace, human evaluation.

The map is the only feature requesting external assets at runtime. Its tiles are optional, are loaded only after a click, and have an error notice plus a full-map fallback link. Third-party source links are maintained outside this project.

## Maintenance

Edit source templates and run the build; avoid hand-editing generated HTML. When updating official prices, change **both** the visitor-guide table in `src/pages.mjs` and the estimator in `public/assets/app.js`, update the verification date and run the estimate tests. Keep photo attribution and licenses with the deployment. Rebuild the deployment ZIP after any changes.
