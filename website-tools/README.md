# Build the website

The private source in `website/` starts at production deployment `dpl_8G8iRHRHkdGP9ecEr1Ds44xm7DCK`. The public contributor repository uses a different build. Its open pull requests are reviewed separately.

From the repository root, run `python3 website-tools/restore-inputs.py` with project read access in `VERCEL_TOKEN`. The utility retrieves missing binaries from the pinned deployment, checks their Vercel digests and preserves existing files. Then run `cd website && node restore-media.mjs && node build.mjs` with Node 24. The build verifies the size and SHA-256 of every public asset and produces `dist/public`.

Production builds also require recent Chromium and WebKit results for the exact public manifest. The baseline report records the recovered production version. Keep provider credentials and any private review materials outside the website directory.
