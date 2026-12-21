# The3DLab website plan

Turn the3dlabeg.com from a portfolio that hands visitors to WhatsApp into a store that takes orders on the site.

**How to use this document.** Moustafa answers the decisions in section 2. Claude then builds one phase at a time from section 6, in order. Anything marked **MOUSTAFA DECISION** (M1, M2...) must not be guessed: use the stated default, or leave the item hidden if there is no default.

## 1. Goal and scope

A visitor can do one of two things, and both end in the same checkout:

1. **Print your file:** upload a 3D file, see it, get an estimated price, place the order.
2. **Buy ready-made:** pick a product with a photo and a fixed price, place the order.

The customer gets an order number, a confirmation email and a tracking link. Moustafa manages everything from an admin dashboard. WhatsApp stays as a help button and is never a required step.

Constraints: no VPS, free tiers wherever possible, Arabic and English, mobile first.

## 2. Moustafa decisions

| ID | Decision | Default if unanswered | Needed for |
|---|---|---|---|
| M1 | Price per gram for PLA, PETG, TPU, ABS and ASA | None. Hide prices | Phase 3; "from" prices in Phase 1 |
| M2 | Printer price per hour, setup fee, minimum order, student discount | None. Hide the estimate | Phase 3 |
| M3 | 10 past orders: file, weight, print time, price charged | None. The estimate stays off until it is calibrated | Phase 3 |
| M4 | First 6 to 10 products: name, price, colours, photos | Show the product with "Ask for price" | Phases 1 and 3 |
| M5 | Delivery areas and fees | Pickup in New Cairo only; delivery arranged by phone | Phase 2 |
| M6 | Deposit or full payment before printing, and whether cash is accepted | Full payment before printing custom files | Phase 2 |
| M7 | Payment details to display: InstaPay, Vodafone Cash, bank transfer | Moustafa sends them after approving the order | Phase 2 |
| M8 | Policy for returns, defects and cancellations | None. Must be written before launch | Phase 2 launch |
| M9 | How long customer files are kept | Delete 60 days after the order is closed | Phase 2 |
| M10 | Which Vercel plan is in use, and who controls the domain | None | Phase 1 check, Phase 2 move |
| M11 | Email that signs in to the dashboard, and the sender address | the3dlab.company@gmail.com signs in; orders@the3dlabeg.com sends | Phase 2 |
| M12 | Whether to sell football-team and fan items, which may need rights from their owners | Leave them out of the store; sell own designs and models licensed for commercial use | Phase 1 |
| M13 | Real prints to photograph for the examples | Use renders labelled "Illustrative example" | Phase 1 |
| M14 | Default language for a first visit | Arabic if the browser lists Arabic, otherwise English (current behaviour) | Phase 1 |

## 3. Current state

Measured on the live site and in this repository, December 2026.

**Sales problems**

- The home page is about 16 screens long at 390 px wide.
- There are no prices and no product photos on the home page or in the shop.
- There is no file upload. The quote form opens WhatsApp and asks the customer to attach the file there.
- `/work` shows 12 examples, all with the same cube drawing.
- The first card in the shop is a product marked "Coming soon".
- The student categories are text cards that cannot be clicked.

**Interface problems**

- The custom cursor covers the text of the main button. Its label can also stay on screen after scrolling away.
- Buttons move toward the pointer, clicks throw sparks and the page plays sounds. These effects make the site feel generated.
- On phones, Kubo covers form fields and product cards.
- The loader holds the first visit for at least 1.9 seconds, even when the page is ready.
- "Watch it print" takes about 4 screens of scrolling, "Anatomy of a project" about 3, and "The build plate" more than 1.

**Bugs**

- `email/Code.gs` ignores a second request from the same email within 10 minutes, including Moustafa's copy, so an order can be lost.
- The quote form has no phone field, although the confirmation email promises a WhatsApp message.
- The form reports that the confirmation email is on its way without checking that it was sent.
- `/og.png` returns 404, so shared links have no preview image.
- `/robots.txt` returns 404, `/sitemap.xml` returns the app's HTML, and every page has the same title.
- There is no analytics.

**Stack:** React 19, TypeScript, Vite, React Router, Three.js, GSAP. It is client-side only and hosted on Vercel. Emails go through Google Apps Script from Gmail, with FormSubmit as a fallback.

## 4. Target site

### Navigation

Print your file, Shop, Examples, Track order. Language and theme switches stay. The header button is "Upload your file".

### Pages

| Route | Purpose |
|---|---|
| `/` | Upload box, products, examples with filters, how it works, FAQ |
| `/print` | Upload, 3D preview, options, estimate, checkout |
| `/shop`, `/shop/:slug` | Product list and product page |
| `/examples` | Example prints with filters; each has "Order something like this" |
| `/checkout` | Shared checkout |
| `/order/:token` | Status, final price, approval, payment proof |
| `/admin` | Dashboard, private |

**Filters:** mechatronics, architecture, product design, research parts, gifts, spare parts, business.

**Old links:** `/students`, `/individuals` and `/business` open `/examples` with the matching filter selected and a short heading, so they still work for ads and search. `/work` redirects to `/examples`, `/collectors` to `/shop`, `/quote` to `/print`, and `/lab` to `/`.

### Keep, change, remove

| Item | Action |
|---|---|
| Brand colours, logo, Kubo, Arabic and English, dark mode | Keep |
| Discussion-date calculator | Keep; move to the student view |
| FAQ and ordering steps | Keep and shorten |
| Material and colour picker | Move into `/print`, applied to the customer's own model |
| "Watch it print" | Reduce to one short section with no long scroll |
| Lab specifications | Reduce to one line on the home page |
| Section headings such as "Pick your door" | Replace with plain ones such as "Upload your file and get a price" |
| Build plate, "Anatomy of a project" | Remove |
| Custom cursor, magnetic buttons, sparks, sounds, loader, shortcuts, hidden page | Remove |

Use the normal system cursor everywhere. Kubo appears in empty states, on the confirmation page and later as the chat button. He is hidden in checkout.

### Interface rules

- The upload box is visible on the first phone screen without scrolling.
- Each screen has one main button. Hover changes colour only and does not move anything.
- Mockups are labelled "Illustrative example" and never presented as customer work.
- Every form field shows its error next to it, and typed data survives a failed submit.
- Animations are short and respect the reduced-motion setting.

## 5. Technical design

### Services

| Need | Service | Free allowance to plan around |
|---|---|---|
| Site and API | Cloudflare Workers with static assets | 100,000 requests a day, 10 ms CPU per request |
| Database | Cloudflare D1 | 500 MB per database, 100,000 rows written a day |
| Files | Cloudflare R2, private bucket | 10 GB, about 400 files of 25 MB |
| Email | Resend, from the3dlabeg.com | 100 a day, 3,000 a month |
| Admin sign-in | Cloudflare Access | Confirm at setup |
| Spam protection | Cloudflare Turnstile | Confirm at setup |

Confirm every limit on the provider's own page before building; the Resend figures come from a comparison site. R2 may ask for a payment card. Vercel restricts its free Hobby plan to non-commercial use, so if M10 shows the site is on Hobby, Phase 2 becomes urgent.

### Order flow

1. The customer uploads a file or adds products, chooses options and enters name, phone, email, and pickup or address.
2. The server saves the order, then sends one email to the customer and one to Moustafa.
3. **Ready-made order:** the price is fixed and payment instructions appear immediately.
4. **Custom file:** Moustafa reviews it and sets the final price. The customer approves it on the tracking page and pays.
5. The customer uploads proof of payment. Moustafa marks the order as paid.
6. Each status change that matters to the customer sends an email.

**Statuses:** `new`, `awaiting_approval`, `awaiting_payment`, `paid`, `printing`, `ready`, `delivered`, `cancelled`.

### File upload and preview

- Accept STL, 3MF and OBJ, up to 50 MB. Accept STEP without a preview until Phase 4. Also accept a model link.
- Read the file in the browser with the Three.js loaders already in the project, inside a Web Worker so the page stays responsive.
- Show a model that can be rotated, its size in millimetres and its volume.
- Warn if any side is over 256 mm, or if the size suggests the wrong unit.
- Upload from the browser straight to R2 with a short-lived signed URL. The server then checks the stored file's size before accepting the order.
- If the preview fails, the customer can still order.

This was tested on a 25 MB STL with about 500,000 triangles: size and volume were read correctly in 82 ms on a laptop. Phones will be slower. The preview does not repair or slice the file; Moustafa still does that before printing.

### Price estimate

```
grams    = (shell volume + inner volume × infill) × material density
price    = grams × price per gram + hours × price per hour + setup fee
estimate = max(price, minimum order) × quantity
```

- Shell volume is approximately surface area × wall thickness, capped at the total volume.
- Estimate the hours from the weight, calibrated with the M3 orders.
- Show a range with "Final price after review", never a single exact figure.
- Keep rates in D1 so Moustafa can change them in the dashboard.
- The server calculates the price. Never trust a total sent by the browser. Custom orders always need Moustafa's confirmation, because the measurements come from the browser.

### Data model

| Table | Main fields |
|---|---|
| `orders` | id, number, token, status, name, phone, email, language, delivery method, address, estimate low and high, final price, notes, created at |
| `order_items` | order id, product id or file id, material, colour, quantity, unit price |
| `files` | id, R2 key, original name, size, dimensions, volume, delete after |
| `products` | id, slug, name and description (AR, EN), price, colours, images, active |
| `rates` | material, price per gram, density, active |
| `settings` | hourly price, setup fee, minimum order, delivery fees |
| `order_events` | order id, old status, new status, time |

### API

- **Public:** `POST /api/uploads`, `POST /api/orders`, `GET /api/orders/:token`, `POST /api/orders/:token/approve`, `POST /api/orders/:token/payment-proof`, `GET /api/products`, `POST /api/estimate`
- **Admin:** `/api/admin/orders`, `/api/admin/products`, `/api/admin/rates`, `/api/admin/settings`

### Security

- The tracking token is long and random. Order numbers alone never open an order.
- `/admin` and `/api/admin` sit behind Cloudflare Access, and the server also verifies the Access token.
- Customer files are private and open only through short-lived links.
- Secrets stay in Worker secrets, never in the repository or the browser.
- Rate-limit uploads and orders, and validate every input on the server.
- Stop accepting uploads before the R2 free storage is full.

## 6. Build phases

Each phase is released on its own. Work on a branch and check phone, desktop, Arabic and English before release.

### Phase 1: Clean up and make the offer clear

Works on the current hosting.

1. Remove the items listed in section 4, along with their unused code and packages. Start with `Cursor`, `Loader`, `Keys`, `Playground`, `Exploded`, `src/lib/sound.ts`, `src/vendor/reactbits` and `matter-js`.
2. Build the new home page, navigation, `/examples` with filters, and redirects. Until Phase 2, `/print` holds the existing quote form.
3. Add product photos and prices from M1 and M4. Move "Coming soon" items to the end.
4. Add a required phone field to the form.
5. Fix `email/Code.gs`: always send Moustafa's copy, and limit only the customer's confirmation. Moustafa must redeploy the script in Google Apps Script.
6. Show success only after the server confirms it. If sending fails, keep the form filled and offer WhatsApp.
7. Add `og.png`, `robots.txt`, a real sitemap, and a title and description for each page that link previews can read without JavaScript.
8. Add analytics for four steps: visit, file or product opened, order started, order completed.

**Done when**

- The home page is 6 phone screens or shorter, and the main action is visible on the first.
- Two requests sent within 10 minutes both reach Moustafa.
- A link shared on WhatsApp shows an image and the correct title.
- No removed effect or unused package remains, and build and lint pass.

### Phase 2: Take orders on the site

1. Set up Workers, D1, R2, Access, Turnstile and Resend, with separate test and live environments.
2. Build upload and 3D preview, checkout, order saving, emails and the tracking page.
3. Build the dashboard: order list with status filter, order details, file preview and download, final price, status changes.
4. Add payment instructions and proof upload, using M6 and M7.
5. Delete old files automatically, using M9.
6. Move the domain's DNS from Vercel to Cloudflare. Keep the Vercel version available until live orders are confirmed.

**Done when**

- A customer can order from a phone without opening WhatsApp.
- The order, file and both emails arrive, and a failed email never loses the order.
- Moustafa can take a custom order from `new` to `delivered` in the dashboard.
- One customer cannot open another customer's order or file.

### Phase 3: Prices and store

1. Add the estimate, calibrated with M3. Switch it on when the final price falls inside the range for at least 8 of the 10 past orders.
2. Add the cart and product pages.
3. Add product, rate and settings management to the dashboard.

**Done when**

- Changing a rate in the dashboard changes the next estimate.
- A ready-made product can be ordered with a fixed total and no manual reply.

### Phase 4: Grow

Choose the order from the analytics.

- **Kubo assistant:** helps choose a material, gives an estimate, checks an order's status and hands over to WhatsApp.
  - It gets prices only by calling the site's estimate function, and never invents one.
  - Use Groq first with Gemini as backup, and confirm current free limits and data terms.
  - Keep keys on the server and limit messages per visitor. Do not send names, phones or addresses to the AI provider.
  - If the limit is reached, show common questions and the WhatsApp button.
- **Online payment:** compare Paymob and similar providers on fees and required documents.
- **STEP preview:** `occt-import-js`, loaded only when needed.
- **Reviews:** ask real customers after delivery.
- **Reminders:** email customers who have not approved or paid.

## 7. Measuring success

Record the first two weeks after Phase 1 as the baseline. Then track, each week:

- Share of visitors who upload a file or open a product
- Share of started orders that are completed
- Time from a new custom order to its final price
- Paid orders and revenue

Improve the step that loses the most people first.

## 8. Instructions for Claude

1. Read this document and the repository before changing anything.
2. Ask Moustafa for the decisions the current phase needs. Do not invent prices, products, policies, reviews or customer work.
3. Build one phase at a time on its own branch. Stop for Moustafa's review at the end of each phase.
4. Keep all text in Arabic and English. Use plain Egyptian Arabic.
5. Ask before deploying, changing DNS, adding a payment card or sending email to real customers.
6. Report what was tested against each "Done when" list, and what was not.
