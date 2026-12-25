# Website handoff

Use this private repository for the integrated website. The Vercel project root is `website/`. The immutable source receipt and binary index are in `website-tools/`. A release owner verifies the deployed revision and the alias on `thevoicefrominside.dev` separately.

## Resume from a fresh checkout

Use Node 24 and Python 3.11 or later. From the repository root, run the following commands. The restore command needs a project-scoped read credential in `VERCEL_TOKEN`. It verifies the digest of each input from the pinned deployment.

```sh
python3 website-tools/check-checkout.py
python3 website-tools/restore-inputs.py
cd website
node restore-media.mjs
node --test tests/*.test.mjs
node build.mjs
```

The build creates `website/dist/public/`. To change a public asset, edit its source and run `python3 website-tools/update-public.py <path-relative-to-public>` from the repository root. Commit the updated source, manifest and any changed blob mappings or chunks together. Production additionally checks the Chromium and WebKit evidence for that exact manifest, with a 24-hour validity window. A physical iPhone check is recorded separately.

## Service boundaries and remaining work

- **Gallery and sales.** The entrance reads the curated `assets/home-experience/gallery-catalog.json`. Link an original to its real published `work_UUID` before offering a sale. The public Vercel gateway reads the seller’s configuration and public artwork. The first-party seller handles authentication, private bids, ten-day holds and Stripe checkout. The tested Worker uses a D1 binding, a migrated inventory, artist mandates and verified merchant configuration. Until that seller is live, the gateway returns `not_open`. Set `ORIGINALS_SELLER_ORIGIN` only after checking that seller’s live contract. Test settlement and webhook retries with Stripe test credentials before enabling real payments.
- **Forum.** The public site shows the project’s two-room demonstration. The separate `private-forum/` application contains the recovered synthetic pilot, per-room aliases, membership and human moderation. Its live Supabase pilot was inactive during verification. Validate the existing RPC, RLS and exposed schemas on the restored pilot, then run its documented member and moderator tests before a separate launch. Keep the private intake and test material outside `website/`.
- **Legal tools, publishing and film.** The legal interview builds drafts and PDFs on the visitor’s device. External delivery, production transcription credentials, editorial approval and social publishing each need their own verified recipient or provider. The entrance audio and the film have separate controls and assets. The release candidate runs 148.333 seconds and has fifteen chapters. See [film verification](film-verification.json) and the [requirements traced to the hand-drawn pages](BILDEKRAV.md) for the measured results and remaining art direction.
