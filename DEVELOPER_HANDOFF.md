# Reacting website — deployment runbook

Public marketing site for Reacting and Dental Assist. This repository is the website only. The Dental Assist application at `https://app.reacting.io` is a separate product and is not implemented here.

This runbook describes the repository at commit `6b8a668f603d9b5f9d0d08a52390060645bd6e2f`. That commit is the production-ready release. The parent commit `3189eabf8cb1aa6b663f2efcdcff36ce9992a389` is the previous commit on `main`. Use it only as a rollback target (section 16). It is not the current site.

Deploy a clean checkout of `6b8a668`. Do not deploy untracked files from a working copy.

Design source of truth, if a visual change is requested later:

- `docs/Reacting-Design-Bible.md`
- `docs/REACTING WEBSITE PLAYBOOK.md`

## Secrets must never be committed

**API keys and server secrets must never be committed to Git.**

That includes `RESEND_API_KEY` and `TURNSTILE_SECRET_KEY`. Do not put them in `.env.production`, `.env.example`, source files, this document, tickets, or screenshots. `.env.production` is tracked and is limited to two public client variables (section 5). Server secrets belong only in the host environment.

`VITE_` values are baked into the client bundle. Never prefix a secret with `VITE_`.

## 1. Repository and release

| Item | Value |
| --- | --- |
| Git remote | `origin` = `https://github.com/ingridreally-uk/reacting-elevating-healthcare-tech.git` |
| Branch | `main` |
| `origin/main` | `6b8a668f603d9b5f9d0d08a52390060645bd6e2f` at handoff |
| Release commit | `6b8a668f603d9b5f9d0d08a52390060645bd6e2f` |
| Commit subject | Finalise procurement, stock and supplier marketing pages |
| Commit date | 2026-09-28 13:45:37 +0100 |
| Parent commit | `3189eabf8cb1aa6b663f2efcdcff36ce9992a389` (rollback only) |
| Package name | `tanstack_start_ts` (`package.json`, `"private": true`) |
| Lockfile | `package-lock.json` (npm) |

`6b8a668` changes `src/routes/dental-procurement-software.tsx`, `src/routes/dental-stock-management.tsx`, `src/routes/dental-supplier-management-software.tsx`, `src/components/marketing/FAQ.tsx`, and the image files in section 13. It deletes `public/product-screens/mkt-suppliers-current.webp`.

There is no `engines` field, `.nvmrc`, or `.node-version`. TypeScript `target` in `tsconfig.json` is `ES2022`. `bunfig.toml` only sets Bun’s minimum package-release age. There is no `bun.lock`. Use npm.

There is no test-runner script, no analytics package, no payment package, no database client, and no authentication library in this repo.

**OWNER ACTION REQUIRED:** GitHub access to `ingridreally-uk/reacting-elevating-healthcare-tech`, and a decision on who may push `main`. `AGENTS.md` states that commits pushed to the Lovable-connected branch sync back to Lovable. This repository does not prove that a push deploys production.

## 2. What you can prove from this repository

Proven in the committed tree:

- Production build script is `npm run build` (`vite build`).
- `vite.config.ts` says `@lovable.dev/vite-tanstack-config` includes Nitro as a build-only plugin, using Cloudflare as the default target. Do not add those plugins again.
- `src/lib/leads/env.ts` reads server secrets from `process.env` and, on the Worker isolate, from Nitro’s `globalThis.__env__`. The comment in that file names the Nitro `cloudflare-module` preset.
- `src/server.ts` is the SSR entry (`vite.config.ts` sets `tanstackStart.server.entry` to `server`).
- Canonical origin is `https://www.reacting.io` (`src/lib/site-url.ts`).
- Apex host `reacting.io` is redirected to `https://www.reacting.io` (`src/server.ts`).

Not in the repository, so do not invent them:

- Cloudflare account, worker name, or custom-domain binding
- DNS records, nameservers, or certificate files
- A `wrangler.toml` (`.wrangler/` is gitignored)
- A GitHub Actions workflow (no `.github/` workflows are tracked)
- Resend account, verified domain, or live secret values
- Proof that Lovable is the only production host

## 3. Build

```bash
git checkout 6b8a668f603d9b5f9d0d08a52390060645bd6e2f
npm ci
npx tsc --noEmit
npm run build
```

| Command | What the repository defines |
| --- | --- |
| `npm ci` | Install from `package-lock.json` |
| `npm run dev` | Vite dev server. `vite.config.ts` sets port `8081`, `strictPort: true`, and opens `http://localhost:8081`. If 8081 is taken, the process exits |
| `npm run build` | Production client, SSR, and Nitro build |
| `npm run build:dev` | `vite build --mode development` |
| `npm run preview` | `vite preview` of a build |
| `npx tsc --noEmit` | Typecheck. There is no `typecheck` npm script |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write across the repo. It rewrites files. Do not run it as a check |

`npm run build` writes gitignored output under `.output` (`.output/public` and `.output/server`). `.output` is not the release. The release is the Git commit.

Lead logic can be checked without sending email:

```bash
node --experimental-strip-types src/lib/leads/selftest.ts
```

`src/lib/leads/selftest.ts` uses fake config strings, including `info@reacting.io` as a fixture. Those strings are not the production `LEAD_FROM` or `LEAD_TO`. The file is not an npm script and is not imported by the site.

`VITE_TURNSTILE_SITE_KEY` and `VITE_WHATSAPP_NUMBER` are read with `import.meta.env` and are fixed when the client is built. Changing either value requires a new production build. The four server variables in section 5 are read on each request. Changing them requires a host environment update, not a source edit.

## 4. Deployment

1. Check out `6b8a668` with a clean tracked tree.
2. Run the build in section 3.
3. Confirm the production build loaded the public client variables (section 5). `npm run build` is Vite production mode. The tracked `.env.production` supplies `VITE_TURNSTILE_SITE_KEY` and `VITE_WHATSAPP_NUMBER` unless the build environment overrides them.
4. Set the four server secrets on the host that runs the Worker (section 5). The application does not read `.dev.vars`. `readServerSecret` reads `process.env`, then `globalThis.__env__`.
5. Deploy the Nitro Cloudflare build using the host Ingrid provides.

**OWNER ACTION REQUIRED:** the production host, credentials, and the deploy action itself. This repo does not contain a deploy command, a worker name, or a dashboard URL. Do not assume `git push` deploys. Do not assume a command printed by a local Nitro build can succeed without those credentials.

`npm run preview` serves a local preview after `npm run build`. It is not proof that the Cloudflare host is configured. Email is sent from a preview only when that process can see the four server variables.

## 5. Environment variables

Every variable the current site code reads:

| Name | Where it is read | Required for | Where it may live |
| --- | --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | `src/components/leads/useLeadSubmit.ts` (`turnstileSiteKey`) | Turnstile widget on `/contact` and `/book-demo`. Empty or non-string hides the widget (`TurnstileField` returns null) | Public. Tracked empty in `.env.example`. Tracked with a value in `.env.production`. Value is not copied into this document |
| `VITE_WHATSAPP_NUMBER` | `src/lib/leads/constants.ts` (`whatsAppChatUrl`) | Optional. E.164 WhatsApp number for the `/contact` click-to-chat link. Unset, blank, or digits-only-empty hides the block | Public. Same files as the site key. Value is not copied into this document |
| `RESEND_API_KEY` | `src/lib/leads/env.ts` | Lead email. Sent as `Authorization: Bearer` to `https://api.resend.com/emails` | Server only. Not set in Git. Commented name in `.env.example` |
| `LEAD_FROM` | `src/lib/leads/env.ts` | `from` on that Resend request. Header newlines are stripped | Server only. Not set in Git |
| `LEAD_TO` | `src/lib/leads/env.ts` | Sole recipient (`to: [LEAD_TO]`). The visitor does not choose this address | Server only. Not set in Git |
| `TURNSTILE_SECRET_KEY` | `src/lib/leads/env.ts` | `secret` posted to Turnstile `siteverify` | Server only. Not set in Git |

If any of `RESEND_API_KEY`, `LEAD_FROM`, `LEAD_TO`, or `TURNSTILE_SECRET_KEY` is missing or blank, `readLeadConfig` returns `ok: false` and the visitor gets the public failure message. The rest of the site still renders.

`.env.example` contains a commented illustration, not a configured sender:

```text
# LEAD_FROM=Reacting Website <website@reacting.io>
```

Do not treat `website@reacting.io` as the live sender. The public address shown on the site is `info@reacting.io` (`PUBLIC_ENQUIRY_EMAIL` in `src/lib/leads/constants.ts`). That address is a `mailto:` link. It is not automatically `LEAD_FROM` or `LEAD_TO`.

`QA_BASE_URL` appears only in untracked local QA scripts. It is not part of the site.

`import.meta.env.DEV` is a Vite built-in. It gates `?qaLead=success` and `?qaLead=error` on the lead forms. Those query flags do nothing in a production build.

**OWNER ACTION REQUIRED:** the live values of all six variables, issued from accounts Ingrid controls. The developer must not generate replacement Resend or Turnstile secrets and commit them.

## 6. Resend and email

Implementation:

- `src/lib/leads/submitLead.ts` loads env, Turnstile, and Resend only inside the server handler.
- `src/lib/leads/resend.ts` `POST`s `https://api.resend.com/emails` with `from`, `to` (one address), `reply_to` (the visitor’s email), `subject`, `text`, and `html`. Timeout is 12 seconds. Any non-OK response or network failure becomes lead code `delivery`.
- Subjects (`src/lib/leads/compose.ts`): `Book Demo — {practice name}` and `Contact — {name}`.
- The form destination is never taken from the visitor.

Domain verification:

- `LEAD_FROM` must be an address on a domain the Resend account will accept. If Resend rejects the sender, this code surfaces `delivery` and the visitor sees “We couldn't send that just now.”
- This repository contains no SPF, DKIM, or Resend DNS records, and no verified-domain id.

**OWNER ACTION REQUIRED:**

- Resend account access
- `RESEND_API_KEY`
- The exact `LEAD_FROM` string Resend will accept
- The exact `LEAD_TO` inbox, and confirmation that a person reads it
- Completing the domain verification Resend shows for that sending domain, including whatever DNS records Resend displays. Those records are not in this repo. Add them at the DNS host for the sending domain, then confirm the domain shows verified in Resend before the first live form test

`info@reacting.io` on the website is the public enquiry address. Use it as `LEAD_FROM` or `LEAD_TO` only when Ingrid says that is the mailbox Resend and the inbox owner will use.

## 7. Cloudflare Turnstile

Implementation:

- Widget script: `https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit` (`src/components/leads/TurnstileField.tsx`).
- The widget is `turnstile.render` with the public site key. Token callback, error callback, and expired callback are wired. Error or expiry clears the token.
- Server check: `POST` `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `secret` and `response` (`src/lib/leads/turnstile.ts`). Timeout is 8 seconds. Success requires JSON `success === true`.
- The site key must be present at **build** time. The secret must be present at **request** time. They are a pair from the same Turnstile widget.

Production hostnames:

- After the apex redirect, form HTML is served on `www.reacting.io`. The widget therefore runs on `www.reacting.io`.
- The Turnstile widget’s hostname allowlist must include `www.reacting.io`. A token minted for another hostname fails `siteverify`.
- `reacting.io` itself 301s before the page renders, so the form is not shown on the apex. Add `reacting.io` to the widget only if a host ever serves the form HTML on that name.
- Local `npm run dev` on `localhost` needs the widget to allow `localhost`, or the local form cannot pass Turnstile. That is separate from the production widget.

**OWNER ACTION REQUIRED:** the Cloudflare Turnstile widget for this site, `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, and confirmation the production widget allows `www.reacting.io`. Do not create a second widget and commit its keys. Do not reuse a widget whose hostnames are only `localhost`.

## 8. WhatsApp

`whatsAppChatUrl()` in `src/lib/leads/constants.ts`:

- Reads `VITE_WHATSAPP_NUMBER`.
- Strips non-digits and builds `https://wa.me/{digits}?text={encoded prefill}`.
- Prefill text is exactly: `Hi Reacting — I have a question about Dental Assist.`
- Used only on `/contact`. The block title is “Quick question?” and the link label is “Chat on WhatsApp”.
- This is a `wa.me` link. This repo does not call the WhatsApp Business API.

The production build picks up the number from `.env.production` unless overridden. Do not print that number into Git, tickets, or this file.

### Live test

Do this on the production deployment, on a phone with WhatsApp installed, after the production build that contains the number.

1. Open `https://www.reacting.io/contact`.
2. Confirm the “Quick question?” block and the “Chat on WhatsApp” link are visible. If they are absent, the production bundle was built without a usable `VITE_WHATSAPP_NUMBER`. Rebuild with the number set. A Worker env change alone does not update a `VITE_` value.
3. Confirm the link `href` is `https://wa.me/` plus digits only, with `text` set to the encoded prefill above. The digits must be the E.164 number Ingrid supplied, without a leading `+` in the path.
4. Open the link. WhatsApp must show a chat to that number with the prefill in the composer.
5. Send the message.
6. Confirm the message arrives on the WhatsApp account for that number.

**OWNER ACTION REQUIRED:** Ingrid confirms the number, that WhatsApp is active on it, and who will reply. The page says the team will reply during working hours.

## 9. Contact and Book a Demo testing

Both forms post through `submitLead` (`POST` server function). They share the honeypot `faxNumber` (off-screen; do not fill it), Turnstile, and a submit-time window: at least 800ms after the form mounted, and at most 2 hours (`MIN_SUBMIT_MS`, `MAX_SUBMIT_AGE_MS`). A filled honeypot or a bad timestamp returns code `spam`. The visitor still sees the same generic failure line, without the extra validation sentence.

`?qaLead=success` and `?qaLead=error` work only when `import.meta.env.DEV` is true. Do not use them as the production test.

Public failure copy (`LeadError`): “We couldn't send that just now. Please try again, or email info@reacting.io.” Code `validation` adds: “Please check the required fields and email address.”

### `/contact`

Required: Name, Work email, Message. Optional: Practice / company. Button: “Send Message” (label becomes “Sending...”).

Success replaces the form with “Sent” / “Message received” / “Thanks for getting in touch. A member of our team will respond within one working day.”

Email subject: `Contact — {name}`. Body includes name, work email, practice/company when provided, message, `Source: Contact`, and an ISO timestamp. `reply_to` is the visitor email.

### `/book-demo`

Required: First name, Last name, Work email, Practice name. Optional: Role, Number of surgeries, Anything we should know? Button: “Request Demo” (label becomes “Submitting...”).

Success: “Sent” / “Demo request received” / “Thanks — we've received your request. A member of our team will contact you within one working day to arrange your 30-minute demo.”

Email subject: `Book Demo — {practice name}`. Body includes the fields above, `Source: Book Demo`, and an ISO timestamp.

### Production pass

Run both tests on `https://www.reacting.io` after DNS cutover, from a normal browser, with the Turnstile widget visible and completed. Wait longer than a second before submitting. Use an inbox you can open.

1. Submit `/contact` with a real name, real email, and a message that identifies the test. Leave Practice / company blank once, and filled once.
2. Confirm the success card. Confirm `LEAD_TO` receives one email, subject `Contact — {name}`, and that Reply-To is the address you typed.
3. Submit `/book-demo` with first name, last name, work email, and practice name. Role, surgeries, and notes can be filled on a second test.
4. Confirm the success card and a `Book Demo — {practice name}` email at `LEAD_TO` only.
5. Confirm a blank required field is blocked in the browser and that no email is sent.
6. Confirm an incomplete Turnstile check does not show the success card and does not deliver mail.
7. Reply to each test from `LEAD_TO` and confirm the reply goes to the visitor address, not to a hardcoded inbox.

**OWNER ACTION REQUIRED:** Ingrid watches `LEAD_TO` during this test and confirms both messages arrived and are readable.

## 10. Production routes

Canonical host for every URL below is `https://www.reacting.io`. `pageMeta` in `src/lib/seo.ts` sets `index, follow`, a canonical link, Open Graph, and a Twitter card. Default social image is `/og-reacting-dental-assist.png` unless a route overrides it.

| Path | Role |
| --- | --- |
| `/` | Homepage |
| `/product` | Product story and product explorer |
| `/pricing` | Practice plan. Trial CTA is `https://app.reacting.io/signup` |
| `/about` | Company |
| `/contact` | Enquiry form, public `info@reacting.io`, optional WhatsApp |
| `/book-demo` | Demo form |
| `/dental-stock-management` | Stock page |
| `/dental-procurement-software` | Procurement page |
| `/dental-supplier-management-software` | Supplier page |
| `/resources` | Resource hub (`src/routes/resources.index.tsx`; `resources.tsx` is the layout) |
| `/resources/dental-stocktake-checklist` | Stocktake article. Download `/downloads/Reacting-Dental-Stocktake-Template.xlsx`. OG image `/og-dental-stocktake-template.png` |
| `/resources/dental-supply-request-template` | Supply-request article. Download `/downloads/Reacting-Dental-Supply-Request-Template.xlsx`. OG image `/og-dental-supply-request-template.png` |
| `/privacy` | Privacy policy |
| `/terms` | Terms of use |
| `/cookies` | Cookie policy. No consent banner and no analytics cookies are implemented in this repo |

Header links: Product, Pricing, About, Login (`https://app.reacting.io/login`), Book a Demo (`/book-demo`), Start Free Trial (`https://app.reacting.io/signup`). Below the `md` breakpoint those actions are in the menu button.

Redirects, implemented in code:

| Request | Result | Source |
| --- | --- | --- |
| `/features` | 301 to `/product` | `src/routes/features.tsx` `beforeLoad`. The old page component remains in the file and is not rendered. Do not delete the route file. Do not mount that page. It references retired `SCREENS` / `SCREEN_FOCUS` crops |
| Host `reacting.io` | 301 to `https://www.reacting.io` with the same path | `src/server.ts` |
| `/de` and `/de/` | 301 to `/` | `src/server.ts` |

`public/robots.txt` allows all crawlers and points at `https://www.reacting.io/sitemap.xml`. `public/sitemap.xml` lists the pages in the table above. It does not list `/features`. `lastmod` values are static XML. They are not generated from Git.

`app.reacting.io` links are external. This site does not authenticate users and does not call an app API.

## 11. Live images in `6b8a668`

Browser paths omit `public/`. These are the files the current routes render. `object-fit` on these proofs is `contain`.

Tailwind breakpoints are the defaults. `src/styles.css` does not override them. `md` is 768px, `lg` is 1024px, `xl` is 1280px.

### Procurement — `/dental-procurement-software`

| Proof | Width | File |
| --- | --- | --- |
| Request | below `lg` | `/product-screens/mkt-purchasing-request-mobile.webp` |
| Request | `lg` and up | `/product-screens/mkt-purchasing-request.webp` |
| Comparison | below `md` | `/product-story/art-compare-prices.png` |
| Comparison | `md` and up | `/product-story/art-compare-rows.png` |
| Order | below `md` | `/product-screens/mkt-order-543-mobile.png` |
| Order | `md` up to but not including `xl` | `/product-screens/art-manager-order.png` |
| Order | `xl` and up | `/product-screens/art-manager-order-desktop.png` |
| Receive | below `md` | `/product-screens/mkt-receive-543-mobile.webp` (hardcoded on the mobile branch) |
| Receive | `md` up to but not including `xl` | `/product-screens/mkt-receive-543.webp` |
| Receive | `xl` and up | `/product-screens/mkt-receive-543-desktop.webp` |

`RECEIVE_PROOF.mobile` is still `/product-screens/mkt-receive-543.webp`. That property is not what the mobile branch renders. Leave the hardcoded mobile file in place.

The procurement FAQ passes `fullWidth`. Below `lg` the accordion uses the wider mobile spacing added in `FAQ.tsx`.

### Stock — `/dental-stock-management`

| Proof | Width | File |
| --- | --- | --- |
| Stock matches | below `lg` | `/product-screens/mkt-stock-matches-mobile.webp` |
| Stock matches | `lg` and up | `/product-screens/mkt-stock-matches-card.webp` (aspect `839 / 580`) |
| Owner overview | below `lg` | `/product-screens/mkt-dash-current-mobile.webp` |
| Owner overview | `lg` and up | `/product-screens/mkt-dash-current.webp` |
| Purchasing responses | below `md` | `/product-story/art-compare-prices.png` |
| Purchasing responses | `md` and up | `/product-story/art-compare-rows.png` |

Owner overview aspect is `1588 / 562` at both widths, with `contain`. The purchasing section order at every width, including `lg`, is intro, then comparison copy, then the proof.

### Suppliers — `/dental-supplier-management-software`

One file at every width:

- Record: `/product-screens/mkt-supplier-detail.webp` (aspect `1600 / 956`)
- Directory: `/product-screens/mkt-suppliers-directory.webp` (aspect `1620 / 513`)

`mkt-suppliers-current.webp` was removed in `6b8a668`. Do not restore it.

### Retired for these three pages

These paths are the previous procurement, stock, or supplier choices. They are not the live proofs in `6b8a668`:

| Previous path | What it was | Current path |
| --- | --- | --- |
| `/product-screens/mkt-stock-matches.webp` | Stock-matches desktop | `/product-screens/mkt-stock-matches-card.webp` |
| `/product-screens/mkt-purchasing-responses.webp` | Stock purchasing responses at both widths | `art-compare-rows.png` from `md` up, `art-compare-prices.png` below `md` |
| `/product-screens/mkt-suppliers-current.webp` | Supplier directory (deleted in this commit) | `/product-screens/mkt-suppliers-directory.webp` |
| `/product-screens/art-manager-order-m.png` as the procurement order mobile | Procurement order below `md` | `/product-screens/mkt-order-543-mobile.png` |
| `/product-story/art-receive-focus.png` as the procurement receive mobile | Procurement receive below `md` | `/product-screens/mkt-receive-543-mobile.webp` |

`art-manager-order-m.png` is still the homepage Practice Manager mobile image. `art-receive-focus.png` is still the Product Story receive mobile image. Those two uses were not changed in `6b8a668`.

Untracked `public/product-screens/art-manager-order-mobile.png` is not the committed order mobile. Do not swap it in.

### Unchanged in `6b8a668`

Homepage hero (`MarketingHero` / `HERO_DASHBOARD`): `/product-screens/mkt-dash-newest.webp` at both breakpoints, `contain`, aspect `1610 / 882`. The layout switches at `lg`.

Homepage role tabs (`Outcomes.tsx`), `<picture>` source at `max-width: 767px`:

| Role | Desktop | Mobile |
| --- | --- | --- |
| Owner | `/product-screens/proof-role-owner.png` | same file |
| Practice Manager | `/product-screens/art-manager-order.png` | `/product-screens/art-manager-order-m.png` |
| Nurse / Stock Lead | `/product-screens/art-nurse-low-stock.png` | same file |

Product Story (`ProductStoryHero.tsx`), same 767px picture switch. Interval 3600ms. Reduced motion stays on scene 0 and does not autoplay. Inactive scenes are `opacity: 0` and `visibility: hidden` in the same render.

| Scene | Desktop | Mobile |
| --- | --- | --- |
| Dashboard | `/product-story/01-dashboard.png` | `/product-story/art-dashboard-kpis.png` |
| Attention | `/product-story/proof-attention.png` | `/product-story/art-attention-cards.png` |
| Comparison | `/product-story/art-compare-rows.png` | `/product-story/art-compare-prices.png` |
| Receive | `/product-story/04-receive-order.png` | `/product-story/art-receive-focus.png` |

Product Explorer (`src/routes/product.tsx`), DOM switch at `lg`:

| Tab | Desktop and mobile file | Exception |
| --- | --- | --- |
| Inventory | `/product-screens/proof-explorer-inventory.png` | aspect `680 / 800` |
| Suppliers | `/product-screens/proof-explorer-suppliers.png` | |
| Expiry | `/product-story/proof-attention.png` | below `lg`: `/product-story/proof-attention-m.png` |
| Insights | `/product-screens/proof-explorer-insights.png` | |

`DIP_SCREENS`, `HERO_LOOP_VIDEO`, and `PRODUCT_TOUR_VIDEO` in `src/components/marketing/content.ts` are not mounted on the homepage. `ProductMock` in `src/components/site/ProductMock.tsx` is not mounted. Do not wire those paths in as the live proofs.

## 12. Production QA checklist

Check the deployed `www` site, not an old preview and not a dirty working tree. Viewports: mobile 390px, tablet 768px and 1024px, desktop 1280px and 1440px. 768 and 1024 are both required because several images switch at `md` and others at `lg`. 1280 is required because procurement order and receive switch again at `xl`.

### Every viewport

- `https://www.reacting.io/` returns the homepage, not a host error page.
- Header: menu button below 768px; Product, Pricing, About, Login, Book a Demo, and Start Free Trial visible from 768px up.
- Login opens `https://app.reacting.io/login`. Start Free Trial opens `https://app.reacting.io/signup`.
- Footer shows Reacting Ltd, company number 16587479 (`src/lib/company.ts`).
- `/features` ends on `/product`.
- `https://www.reacting.io/robots.txt` and `https://www.reacting.io/sitemap.xml` load.
- Both workbook URLs download: `/downloads/Reacting-Dental-Stocktake-Template.xlsx` and `/downloads/Reacting-Dental-Supply-Request-Template.xlsx`.

### Mobile (390)

- Procurement request shows `mkt-purchasing-request-mobile.webp`.
- Procurement comparison shows `art-compare-prices.png`.
- Procurement order shows `mkt-order-543-mobile.png` (header, both items, and the order total). It must not be `art-manager-order-m.png`.
- Procurement receive shows `mkt-receive-543-mobile.webp`. It must not be `art-receive-focus.png` or the wide `mkt-receive-543.webp`.
- Stock matches shows `mkt-stock-matches-mobile.webp`.
- Stock owner overview stays `contain` at `1588 / 562`.
- Stock purchasing responses shows `art-compare-prices.png`, not `mkt-purchasing-responses.webp`.
- Supplier record is `mkt-supplier-detail.webp`. Supplier directory is `mkt-suppliers-directory.webp`, not `mkt-suppliers-current.webp`.
- Homepage hero is `mkt-dash-newest.webp`.
- Product Story and homepage role images use the mobile files in section 11.
- Contact: WhatsApp block visible, form fields usable, Turnstile widget visible, no horizontal page scroll from the honeypot.

### Tablet (768 and 1024)

- At 768, procurement request is still the mobile file (`lg` has not been reached). Comparison, order, and receive have switched to their `md` files: `art-compare-rows.png`, `art-manager-order.png`, `mkt-receive-543.webp`.
- At 768, stock matches and owner overview are still the mobile files. Stock purchasing responses has switched to `art-compare-rows.png`.
- At 1024, procurement request switches to `mkt-purchasing-request.webp`. Stock matches switches to `mkt-stock-matches-card.webp`. Stock owner overview switches to `mkt-dash-current.webp`.
- At 1024, procurement order is still `art-manager-order.png` and receive is still `mkt-receive-543.webp` (`xl` has not been reached).
- Product Explorer uses the stacked branch at 768 and the desktop branch at 1024. Expiry uses `proof-attention-m.png` below 1024 and `proof-attention.png` from 1024 up.
- Product Story at 768 still uses the desktop scene files, because the picture source is `max-width: 767px`.

### Desktop (1280 and 1440)

- Procurement order is `art-manager-order-desktop.png`.
- Procurement receive is `mkt-receive-543-desktop.webp`.
- Procurement request, comparison, stock proofs, and supplier proofs match the `lg`/`md` rows in section 11.
- Supplier directory is the `1620 / 513` directory image.
- Homepage role stage keeps `lg:min-h-[28rem]`.
- Product Story scenes replace one another without a crossfade. Hidden scenes stay in the grid and are not visible.
- Open each scene’s image URL directly and confirm it is the file named in section 11.

### Forms

Complete section 9 on desktop and once on a 390px-wide viewport.

## 13. DNS, HTTPS, and domain cutover

Production names the site code knows:

- `www.reacting.io` — canonical host (`SITE_ORIGIN`, sitemap, robots, canonical tags)
- `reacting.io` — apex. `src/server.ts` 301s it to `https://www.reacting.io` and keeps the path

This repository does not contain DNS records, nameservers, or a certificate. Do not invent A, AAAA, or CNAME targets.

**OWNER ACTION REQUIRED:** the DNS host login, the Cloudflare (or other) account that will serve the Worker, and permission to attach both hostnames. Ingrid must confirm when the previous site, if any, may be replaced.

Cutover checks, after the host is attached:

1. `https://www.reacting.io/` loads this release over HTTPS. The certificate is valid for `www.reacting.io`.
2. `https://reacting.io/contact` returns 301 to `https://www.reacting.io/contact`.
3. `http://reacting.io/...` and `http://www.reacting.io/...` reach HTTPS. How the host forces HTTPS is not defined in this repo. Confirm the behaviour on the host. The apex redirect in `src/server.ts` sets `https` when it handles `reacting.io`.
4. `https://www.reacting.io/de` and `https://www.reacting.io/de/` return 301 to `https://www.reacting.io/`.
5. `https://reacting.io/de` returns 301 to `https://www.reacting.io/`.
6. A deep link keeps its path: `https://reacting.io/dental-procurement-software` goes to `https://www.reacting.io/dental-procurement-software`.
7. `app.reacting.io` still opens the product app. Do not point that name at this marketing build.
8. Re-run the procurement, stock, and supplier image checks in section 12 so the cutover is serving `6b8a668`, not an older deployment.
9. Re-run the contact, Book a Demo, and WhatsApp live tests. Turnstile must succeed on `www.reacting.io`, which means the production widget allowlist includes that hostname.

`public/sitemap.xml` and `public/robots.txt` already use `https://www.reacting.io`. No `vercel.json`, `netlify.toml`, or `_redirects` file exists. Host redirects are in `src/server.ts`.

## 14. Rollback

Current release: `6b8a668f603d9b5f9d0d08a52390060645bd6e2f` on `main`.

Previous commit on `main`: `3189eabf8cb1aa6b663f2efcdcff36ce9992a389` (`fix: remove product carousel ghosting and refine inventory layout`). Deploying that commit again restores the procurement, stock, and supplier pages from before `6b8a668`, including `mkt-suppliers-current.webp`, and removes the image files `6b8a668` added.

To roll the code back:

```bash
git checkout 3189eabf8cb1aa6b663f2efcdcff36ce9992a389
npm ci
npm run build
```

Then deploy that build with the same host path used for `6b8a668`. Leave server secrets as they are. They are not stored in the commit.

Do not force-push `main`. `AGENTS.md` says rewriting published history on the Lovable-connected branch drops project history on Lovable’s side.

**OWNER ACTION REQUIRED:** if the host keeps previous deployments, Ingrid (or the host admin) rolls back there. This repository has no deployment id, no release alias, and no workflow that records what is live. A Git checkout does nothing to production until that host is updated.

After any rollback, repeat the apex and `www` checks in section 13 and one contact-form send, so the Worker still has the server secrets.

## 15. Untracked files on a developer machine

A clean clone of `6b8a668` does not include them. Do not commit them as part of the deploy. Do not copy them over the files in section 11.

At handoff, the working copy also contained untracked screenshot drafts under `public/product-screens` and `public/product-story` (including `art-manager-order-mobile.png`, `mkt-explorer-suppliers-clean.webp`, `role-*` drafts, and `product-story/05-receive-order.png`), plus local `scripts/` QA utilities, `resources/Reacting-Dental-Stocktake-Template.xlsx` (the public download is `public/downloads/...`), and gitignored `qa-screenshots/`. None of those are the release.

## 16. First actions

1. Clone `https://github.com/ingridreally-uk/reacting-elevating-healthcare-tech.git` and check out `6b8a668f603d9b5f9d0d08a52390060645bd6e2f`. `git status` should show no tracked modifications.
2. **OWNER ACTION REQUIRED:** obtain host access, Resend access, Turnstile widget access, the WhatsApp number confirmation, `LEAD_FROM`, and `LEAD_TO` from Ingrid.
3. `npm ci`, `npx tsc --noEmit`, `npm run build`.
4. Set the four server secrets on the host. Confirm the production build’s Turnstile widget is the `www.reacting.io` widget.
5. Attach `reacting.io` and `www.reacting.io` using the DNS access from Ingrid. Run section 13.
6. Run section 12, then the WhatsApp send in section 8 and both form sends in section 9.
7. Do not format the repo, swap in retired images, or commit secrets.
