# Orlando City Screening

Live at https://orlandocityscreening.top/ on Cloudflare Worker `orlando-city-screening`. Use branch `main`. This is a direct Worker deployment. Pushing to GitHub alone does not publish it.

## Build and verify

Use Python 3.10+ and Node 24. No npm dependencies are required.

```sh
python3 -B build.py
python3 -B verify.py
node --test test-*.cjs test-worker.mjs
```

The HTML build defaults to the HTTPS production origin. For a local preview set OCS_PREVIEW=1 for both Python commands and serve docs locally. Rebuild for production before committing. Phone links use the real business number even in preview. Never publish a preview build or its noindex headers to the custom domain.

## Release

Configure the deployed Worker using wrangler.jsonc. Set OWNER to the verified manager email and SALT to a persistent random secret via Cloudflare secrets. Keep these values outside Git. Configure the MAIL destination restriction to the same verified manager at deploy time. The Worker sends only to OWNER. Set up a verified sender on alerts.orlandocityscreening.top before deploying to a different account. Apply schema.sql to the dedicated D1 database with wrangler d1 execute or the D1 console. This file is additive. Never bind a different client database.

Run the build and checks, then wrangler deploy from the project root with the authorized Cloudflare account. Verify both host redirects, the HTTPS home page, robots.txt, all sitemap entries, a 404, and /inbox/. Ten local guides are public. The Worker redirects 60 older service links to the matching service with a city hint. Their HTML files are noindex fallbacks. Keep those files out of the public manifest and sitemap. Public URL, calculator link, callback and redirect checks live in verify.py and the Node tests. The inbox and API stay outside the sitemap. A request from outside the production origin cannot submit leads.

## Operations

Go to https://orlandocityscreening.top/inbox/ and use the registered manager email. Request a single-use code valid for ten minutes. Sign out after use. Only the manager receives new lead alerts. They contain a reference and link, no caller contact fields. Follow up from the inbox. An accepted alert means the email service accepted the message. If an alert fails the lead stays in D1. Check the inbox daily and review entries with notification status failed or pending. No automatic contractor forwarding is configured.

- Record outcomes and won revenue. Use Spam to exclude junk forms. Requests with the same phone, city, service and message within ten minutes share one reference.
- Check the actual phone log before marking a tap confirmed. A tap may open the dialer and stop there. Mark overlaps with existing leads Duplicate. Calls dialed manually are not captured.
- Source is the initial visit for a 30 minute browser-tab session where available. Campaign slugs are limited to letters, digits, hyphens and underscores. Use non-personal campaign labels only. No raw referrer URLs or ad click IDs are stored. Client events may be blocked. Saved forms are counted directly from the database.
- The private dashboard uses rolling periods, with lead revenue attributed to request creation time. The daily D1 view uses UTC days for forms and taps only. Activity older than 400 days without a call record is pruned. Review and remove personal lead details when no longer required. Keep contact details and raw exports out of Git.
- Test on a fresh tab with ?utm_campaign=deployment-qa and use Site QA and 4075550132. Those events and that exact test identity are excluded from reporting. Only test in production when an owner alert is expected.

## Search

The submitted sitemap is https://orlandocityscreening.top/sitemap.xml. Check indexing and query performance at 14 and 28 days. Prioritize service pages with impressions and low clicks, then compare resulting qualified leads. Avoid mass city pages. Confirm service areas, project photos and rates directly with the contractor. The photos in this release are illustrative. The calculators use editable benchmarks or example figures and never quote a contractor price.

## Search review • December 20, 2026

Google verified domain ownership and processed 11 URLs. All 11 were absent at initial inspection and accepted into the priority crawl queue. Those requests establish no rankings. Keep the Google DNS TXT record in place. Search Console reports are at https://search.google.com/search-console?resource_id=sc-domain%3Aorlandocityscreening.top .

- Check the index report and inspect /, /screen-repair/ and /rescreening/ first. If excluded, record the reason, last crawl, fetch, rendered HTML and chosen canonical before changing content.
- For indexed pages, separate branded queries from nonbrand queries by page. Compare complete periods of 28 days, extend to 90 for sparse data. Record clicks, impressions, CTR, position and qualified requests by landing page separately. Query rows are incomplete. Never assign a query to a caller.
- If impressions are low, obtain permission for a completed job example on that specific service page. Document the area, month, panel counts, material and decision, with original photos cleared for web use. Only request a domain link from a genuine listing or partner after owner authorization.
- For impressions without clicks, check actual query, device and result layout before changing one title. For clicks without requests, review mobile form completion, call log matches and manager follow-up.
- Price comparisons and local citations live in local.py. Recheck rates against the linked originals before changing dated examples. Confirm every customer-facing claim with its source. The two price lists are independent of the contractor.

## Tracker and project evidence

The public tracker is /pool-screen-price-tracker/. Append one dated object to prices.json per completed source review. Match the schema of the previous record. Verify the three public sheets and applicable minimums individually, including any panel-count cutoffs. Record only explicitly published figures. If a page is inaccessible or its rules are unclear, hold the update and report why. Do not silently carry an old rate into a new observation. The rendered date selector, CSV, panel examples, homepage FAQ and price history use this file. Share links contain the date and lower, side and roof counts only. The first snapshot has no trend.

Run python3 -B build.py, python3 -B verify.py and node --test test-*.cjs test-worker.mjs before releasing. Keep docs/assets/orlando-panel-prices.csv in the deployed asset manifest. Deploy the worker with its existing restricted email binding, D1 database, owner and salt. Confirm /projects/, /pool-screen-price-tracker/, CSV, sitemap and public service pages. Never use the old numbered page total as an acceptance threshold.

The two albums are on BuildZoom under Orlando City Screening LLC. Link to the original gallery until reproduction rights are established. The Google Maps place ID matches the number and company name. Directory review counts differ, so avoid hardcoding review totals. Home Services Partners and Winter Garden Top Rated point to a .com. Confirm ownership and preferred canonical site with the client before requesting listing changes.

### Directory referrals

On 2026-12-20, [Florida Home Network](https://floridahomenetwork.com/pro/orlando-city-screening-llc-orlando/) and [BestYell](https://orlando-city-screening-llc.bestyell.com/) marked their new listings claimed after domain email verification. [TechTools](https://techtools.cz/launchpad-api/listing/24620-orlando-pool-screen-price-tracker) links to the tracker. Check for an existing entry before submitting anywhere. Keep management URLs and verification codes private.

The inbox groups visits, tap events and saved estimates by a fixed list of directory names. A recognized source tag takes precedence over a host, and paid clicks take precedence over either. A source is directional evidence only. Browsers can drop a referrer, and campaign tags can be copied. A directory in the allowlist is not evidence of a published link. Verify a public link before counting the referring domain.

## Discovery and lead attribution

[Live price comparison](https://orlandocityscreening.top/pool-screen-price-tracker/) · [Public price observations](https://orlandocityscreening.top/assets/orlando-panel-prices.csv) · [Project references](https://orlandocityscreening.top/projects/)

Apply the additive discovery table in schema.sql before upgrading the Worker. The build computes content hashes for public HTML. A GET of /sitemap.xml after publishing triggers a background IndexNow notification for changed canonical pages only. Recheck with SELECT attempted,status,submitted FROM discovery. Status 200 or 202 means received or queued. Neither confirms indexing. A failed request can retry on a sitemap visit after the cooldown. A 429 waits at least 24 hours. Never force a retry. The public key file is served by the Worker. Update the routes list with any new public page.

The private inbox groups recognized ChatGPT, Claude, Perplexity, Gemini, Copilot and Grok referrers and source tags by first landing page. Paid clicks take priority. Referrer paths and prompt text are discarded. Google AI features cannot be isolated from normal search here. A referral cannot establish that an answer recommended the business. Phone taps need manual confirmation. Exclude QA traffic with utm_campaign=deployment-qa.

For each monthly review record the exact date, engine and unbranded prompts for Orlando panel repair, cost with a visit minimum, and full rescreening. Record the company mention, cited URL, recommendation, and factual errors separately. Preserve a zero when no source matches. Compare recognized leads by source and landing page in the inbox with the preceding period.

The [Orlando repair company comparison](https://orlandocityscreening.top/orlando-pool-screen-companies/) uses the latest tracker snapshot and is linked from the guides. The separate bid calculator keeps entered amounts in the browser. Its optional estimate action attaches only the displayed question. The publisher has no verified public rate schedule and is excluded from calculated price comparisons. The [SchemaFinder community record](https://schemafinder.com/dataset/c-1797788111-2fpxl6) references the CSV, so preserve its URL and columns.

## Reporting actual outcomes

Run the handoffs table definition in schema.sql before deploying. When upgrading from the old schema, replace the daily view with the new definition to exclude duplicates. No leads need to be rewritten.

In /inbox/, check for the same customer and job across calls and forms. Mark repeats Duplicate, keep the outcome on one record and remove spam from the count. Copy request copies customer details for private delivery only. Manually send the request to the authorized contractor before pressing Mark as sent. This records the time you confirmed the handoff. It does not prove delivery or trigger a message. Match taps with the contractor’s phone log before marking calls Confirmed. A manually dialed call without a tap may be missed.

Export the results CSV for the rolling 28 days. Compare Google organic visits, forms marked sent, verified calls, quotes, jobs and revenue by first landing page. Outcomes are credited to the original inquiry period, so refresh earlier reports as jobs close. The CSV contains aggregate counts and revenue only. Check Search Console clicks separately. A click can be missing from browser attribution and a tagged visit can be mislabeled. The initial traffic benchmark is 34 clicks over 28 days on the separate sod site. Evaluate business value by unique qualified inquiries and jobs, not by traffic alone.


## Orlando rescreen worksheet

The worksheet in rescreen.py uses a dated local rate schedule, separate from the observed panel prices in prices.json. Verify the rate tiers at the source before updating them. Examples assume a rectangular footprint and three screened walls. Custom rates and privately entered bids are excluded from share links and callback text. Worksheet dimensions are copied to the request only when the visitor chooses that action.

The private report and CSV count each recorded session once per activity per source and first landing. A copy, print dialog or estimate click is an interaction. A saved form needs a valid D1 record and a verified call needs a manual match. Older events missing a session identifier are counted individually. Test events are excluded. Run node --test test-*.cjs test-worker.mjs and python3 -B verify.py after building.

## Service area and current outcomes

The first visit carries one coarse placement derived by the Worker from Cloudflare's approximate network location. It compares Florida place names with the ten location guides. The event stores only area_match, area_other or page for unknown. No raw network city, coordinates or IP address is stored in visit events. Existing visits stay unknown. The location a customer supplies for an estimate is separate. A mobile gateway, VPN or visitor researching a second home can give a misleading area. Do not filter or refuse inquiries using this estimate.

The report counts a matched session with a phone tap, estimate click, form start or saved request once as local interest. It remains separate from qualified and booked work. Confirm a reachable customer and a suitable local project before marking Qualified. Use Booked after a date for paid work is agreed. Confirm phone activity against the call log and mark overlapping records Duplicate. In rolling reports, the qualified total counts the current Qualified, Quoted, Booked and Won stages. Booked is a current count, so it falls when a job moves to Won or Lost. Check the underlying records before reporting lifetime bookings.

## Checking the local estimate flow

Each city guide has a direct link from the home page and links from relevant services and guides in cities.py. Each example describes a possible repair. The panel counts enter project notes only when a visitor chooses that action. It selects panel repair even when the original service was different. An ordinary estimate retains the referring service when the same-site referrer is available. Changing the service does not change the first landing page.

The local journey checks use Playwright with Chromium and an isolated .invalid origin. The test intercepts all requests, serves the built pages from docs and simulates the API responses. No live forms or email are used. Run after a production build with Playwright available. Set CHROMIUM to an executable path if Playwright has no bundled browser.

```sh
OCS_BROWSER_TEST=1 node --test test-journeys.cjs
```

The test verifies every contextual link at phone and desktop widths, city selection, estimate notes, source attribution, one visit per session and an intact request at the character limit. The standard Node suite skips this browser-only check unless enabled.

## One visit or two

The comparison at /orlando-pool-screen-companies/#two-visits and /assets/orlando-repair-visits.csv are generated from prices.json. For each company and date the comparison uses the same panel rates on one visit and on two separate visits. Apply any minimum once per eligible trip. Compare published examples within a company, since mesh and included work can vary. A difference between starting prices is only an illustration. The print button excludes private bid inputs and lead information.

## First qualifications and bookings

Before deploying the updated Worker, apply the additive lead_milestones CREATE TABLE from schema.sql to orlando-screening-leads. This records the kind and internal reference with two timestamps. It copies no contact information. The table starts empty. Never backdate outcomes from a current status.

The manager inbox shows the Eastern calendar month alongside the rolling reports. Each record qualifies once when first saved as Qualified, Quoted, Booked or Won. Only an explicit Booked selection records a booking. A later Won or Lost retains the earlier milestone. Reports exclude tests, spam, duplicates and records reset to New or Unverified. Review overlapping forms and calls and mark repeats Duplicate. The export groups by first landing and source. Goals are five qualified inquiries and two confirmed bookings per month across all channels, with Google organic shown separately. Check the 100-click target in Search Console.

CityDesk Orlando is an attribution option for a recognized referral. Verify publication, destination and link attributes separately before counting a referring domain.

When updating the 20 × 30 ft comparison in local.py, recheck both source pages, date, dimensions and included work together. The new installation range uses deck area. The separate one-story benchmark uses total screen area from rescreen.py.

## One-story wall layout study

The repair-or-rescreen guide compares one trip from the dated price sheets with an independent full rescreen benchmark. The layout table and orlando-rescreen-layouts.csv use rescreen.py for the rate check date, source and sizes. Keep them separate from prices.json, which contains price observations. The 16 examples are computed scenarios. Cost uses the screened perimeter times 8 feet plus a flat roof. Keep cents in the download and round display totals only once. For ten or more panels, the guide stops giving a list price comparison because volume terms can vary.

On the repair guide, open Compare my costs. A tool click prepares the form for review. Only the explicit callback button sends it. Bid amounts never enter analytics or the prepared message. Dimensions require the visitor to select Include. The test covers 320, 375 and 1366 px. A prepared request has an estimate_click event with placement tool and page /repair-or-rescreen/. For conversion checks, group by first landing and channel. Join on nonempty session to count unique sessions using the tool, preparing a request and saving an estimate, in sequence. Keep missing sessions and phone taps separate. A Google query cannot identify a lead.

## Visual comparison and referrals

The four wall plans at /repair-or-rescreen/#wall-layouts show all 16 examples by deck size. The standalone 30 × 15 ft SVG and layout CSV are built from the same values. Use this layout loads the calculator on this page and resets the size opt-in. It leaves the callback form untouched and refuses to reuse a previous full rescreen bid. The diagrams are illustrative, not customer projects.

The inbox recognizes referring hosts under orlandofamilymagazine.com and wftv.com. Keep referrals separate from earned links. An outbound tip, an editorial click or a copied source tag cannot establish publication. Check the public story and its link directly.
