# Orlando City Screening

## GitHub Pages

Publish the `/docs` directory of `main` to serve this build at `https://dejoski.github.io/orlando-city-screening/`. The files are already built. The seven primary routes have canonical URLs and sitemap entries. The 70 older city paths forward to the corresponding service with a city hint and stay out of the sitemap.

## Custom domain

For a custom domain, set `OCS_ORIGIN` to the exact HTTPS origin, without a path, in the build environment. Allow that same origin in the lead Worker's CORS configuration before launch. Set `OCS_LEADS_URL` only to override the existing public endpoint. Both inputs are embedded in public HTML. Rebuild with Python 3.10+ and deploy the resulting `docs` directory at the root.

```sh
python3 build.py
python3 verify.py
node --test test-form.cjs
```

The form defaults to the same Cloudflare lead receiver as the earlier site. It stores a request under the source `orlando-city-screening` with the notes in `message`. A confirmed receipt means the backend saved the lead. Verify delivery to the contractor separately. The site emits phone clicks, estimate clicks, starts and confirmed saves into `window.dataLayer`. An analytics destination must collect those events for reporting. A tap alone does not establish a completed call.

## Local testing

Serve `docs` locally with `python3 -m http.server 8080 --directory docs`. On a different hostname or outside the configured GitHub project path, the form switches to a local preview and sends nothing. Phone links are real. For a dedicated non-indexable preview build, set `OCS_PREVIEW=1` for the build and verifier. Unset it and rebuild before committing a release.

The gallery uses AI-generated illustrations. DM Sans is self-hosted under the included OFL license.
