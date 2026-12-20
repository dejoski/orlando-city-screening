# Orlando City Screening

The Python generator builds static HTML for the homepage, six service pages and 70 legacy city URLs. Old links forward to the relevant page with a city suggestion. Only the primary pages are candidates for indexing. The planner and estimate review work without paid services.

## Preview locally

Use Python 3.10+ and a current browser.

```sh
python3 build.py
python3 verify.py
python3 -m http.server 8080 --directory docs
```

The checked-in build uses relative paths, noindex and local-only form review. Open the root of the local server. The direct phone links are real. No sample leads are transmitted. Keep this preview off production until the domain and routing are confirmed.

Run `node --test test-form.cjs` on Node 20+ for the offline form checks.

## Production settings

Set OCS_ORIGIN to the final HTTPS origin and OCS_LEADS_URL to the approved HTTPS lead API in the deployment environment. Both values are public build inputs. Never put secrets there. Rebuild and verify with the same environment and deploy docs at the root of that origin. Keep the review build separate. Confirm the receiver accepts the new origin and routes this site's inquiries to the right person.

The form sends name, phone, city, service, message, page and source as JSON. The success state requires a successful response with ok=true and an id. A storage receipt alone does not verify client delivery. Test with an authorized contact and verify receipt separately.

Events sent to window.dataLayer include phone_click, estimate_click, estimate_start, estimate_saved, gallery_open and guide_select. Only the route and the placement or service key accompany the event name. The preview never emits estimate_saved. Connect the approved analytics destination before launch. No third-party tracking is loaded here. A tap shows dialing intent. Actual calls on the shared number need separate confirmation.

Confirm business details, service coverage and image rights. The images are AI-generated illustrations. Substitute approved job photos when available. DM Sans and Fraunces are self-hosted under the included OFL licenses. Check the sitemap, canonical URLs and Search Console after launch.
