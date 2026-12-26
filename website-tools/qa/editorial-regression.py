"""Checks for existing December diary requirements retained in the production gate."""

from pathlib import Path
import hashlib, json
from lxml import html
from playwright.async_api import expect


# Exact pre-redaction and combined file hashes, independent of the generated manifest.
PRIVACY_REVISIONS = {
    "dagbok/2026-11-07-gi-joe/index.html": [
        "e5521943c3b280b7bb1e9a7bc7a02ba337556042b52bca39d53a14314c65457d",
        "694bdc1c535190f85c5d6739fb92bae32c533821a2e5b3552e92283cbf9b20fc"
    ],
    "dagbok/2026-11-09-vi-krever-svar/index.html": [
        "cc6afb74d02dc8081d570bbe6c1ee7c2139619b71a5beb3020645216f2f675cd",
        "209809b0c8397dc1efbfa9f2a59a489c23e6901c1c855ae210a24de8cbb8aa5c"
    ],
    "dagbok/2026-11-11-o-dog/index.html": [
        "626579553e146f66451e3928dac2ea820897e85c498a82fe6c9ec45936ddcb1a",
        "d6ce1e3a73fb37c240829188ca1944c88a4a60d589f32acae775247fdedd06de"
    ],
    "dagbok/hit-men-ikke-lenger/index.html": [
        "0dec4ff6c941828621763145b47802f1c0d4d8b7610b12e2bf2712483a0703f1",
        "70c036556f8f19947e878636d61249bbd6adadc307a29ca0f62c222987033faa"
    ],
    "dagbok/skoleplassen/index.html": [
        "cb7faa0a9e77593191b8ea78b079a619ad21a67996601c3b931c7a580a8be7b4",
        "ebb6dd8511eeb642b13532852cfbfd6c9c155bee82767908da9128cc12c7a003"
    ],
    "dagbok/trening/index.html": [
        "da64369e5b6acd8be939060d1f369cfae54d109e5d6071c26c83806aeb67ddd0",
        "1f5606349f3145831fa25d7ee9ea32fb0d4632ef767a1e3a3002cc4cb2eba89f"
    ],
    "dagbok/treningsbeltet/index.html": [
        "854230dc4cd2ab832f549dc6447b7b008b1c90f7333b94664bb0067cc165eac1",
        "f98093ffb1b1a4e4f47b62a3866b6351a5374fbf9a0ea31023a373ae7dd98aed"
    ],
    "en/dagbok/2026-11-07-gi-joe/index.html": [
        "fecd2f68a2615704958f4c133c4236444d1d62a92f4a17e84d8ea9f6b57e40ae",
        "3d13195cef629f2d723727bf19e29a40d290d199942a25da36abaa4645f98a4a"
    ],
    "en/dagbok/2026-11-09-vi-krever-svar/index.html": [
        "54c1e0f9596532097127467fb1048ee53176db8d9aa8fe0922f9077dc3748d8c",
        "775c2226f96607fd49648513ce78793b0fff07501725b28866080bab550edd9d"
    ],
    "en/dagbok/2026-11-11-o-dog/index.html": [
        "55ad9a1ac6bf837a860117f17c987ee35ee45538102ed0005e14e20a13586177",
        "75ef990b0f6a7205f24d8b9cf44af2bb217852da00d24cff18b14c4740edf1a1"
    ],
    "en/dagbok/skoleplassen/index.html": [
        "19d2a89961ead3f4b0c3482da674d6cc323d7f8faa2ada57e9087bb123d94777",
        "33d9eab7a2bd9a06aa6fa29ebe3756f03e74f785c67a35013658a4807c280b2a"
    ],
    "en/dagbok/trening/index.html": [
        "b2e6940c74adeb4de3ac8ecb5007d9e4b31257409d0540870fa125ffbb268cf6",
        "df08902efe66ad471fc5c62ed63776af71f56eda4bd7141115e01297290abf8b"
    ],
    "en/dagbok/treningsbeltet/index.html": [
        "016c93d73879f7e419618c206fdb7c5406b717bef3692d438a37422515823760",
        "1c897460924ddc96cde99ee5ffa6b43dbbc7b6e5ee899971f6396384349d7520"
    ]
}


def hash256(data):
    return hashlib.sha256(data).hexdigest()


async def measure(browser, page, root, origin, manifest, baseline):
    baseline_bytes = (baseline / "PUBLIC-SHA256.json").read_bytes()
    pinned = "bcc781a9818c30ec804b6c4d428b587e0c3927bf14b09c06e4493f476eba98e0"
    if hash256(baseline_bytes) != pinned:
        raise ValueError("Wrong anonymized reference manifest")
    base = json.loads(baseline_bytes)
    original = hash256((root / "PUBLIC-SHA256.json").read_bytes()) == pinned
    stem = "dagbok/hit-men-ikke-lenger/"
    names = [stem + "index.html", stem + "Mottakerstatus.html"]
    names_to_check = {*names}
    for archive in ("dagbok", "en/dagbok"):
        names_to_check.update(
            p.relative_to(baseline / "public").as_posix()
            for p in (baseline / "public" / archive).glob("*/index.html")
        )
    hashes = {}
    amendments = {}
    for path in sorted(names_to_check):
        old = (baseline / "public" / path).read_bytes()
        if hash256(old) != base[path]["sha256"]:
            raise ValueError("Unverified archival source " + path)
        expected = old if original else old.replace(b"2601-46", b"260146")
        content = (root / "public" / path).read_bytes()
        confirmed_byline = False
        if not original and path == names[0]:
            byline = '<div class="date" id="datolinje">03.12.2026 · Innsatt 260146</div>'.encode()
            updated = byline.replace(b"</div>", " · Bergen fengsel</div>".encode())
            # Only this exact byline may acquire its confirmed institution.
            if expected.count(byline) == 1:
                expected = expected.replace(byline, updated, 1)
                confirmed_byline = True
        checked = hash256(content)
        if not original and path in PRIVACY_REVISIONS:
            before, after = PRIVACY_REVISIONS[path]
            if hash256(expected) != before or checked != after:
                raise ValueError("Unexpected privacy revision " + path)
        elif content != expected:
            raise ValueError("Unapproved article-byte change " + path)
        if checked != manifest[path]["sha256"]:
            raise ValueError("Unapproved article-byte change " + path)
        hashes[path] = checked
        if old != content:
            amendments[path] = {
                "archived_sha256": hash256(old),
                "corrected_sha256": checked,
                "exact_identifier_substitutions": old.count(b"2601-46"),
                "approved_bergen_byline": confirmed_byline,
            }
    gates = {}
    if not original:
        facility_bytes = (
            root / "public/assets/home-experience/diary-facilities.json"
        ).read_bytes()
        if (
            hash256(facility_bytes)
            != manifest["assets/home-experience/diary-facilities.json"]["sha256"]
        ):
            raise ValueError("Unbound facility assignment")
        claimed = json.loads(facility_bytes)["authors"]
        if (
            any(claimed.get(a) != "bergen" for a in ("250418", "260146"))
            or "2601-46" in claimed
        ):
            raise ValueError("Incorrect Bergen writer mapping")
        for lang, route in [("nb", "/"), ("en", "/en/")]:
            ctx = await browser.new_context(
                viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True
            )
            try:
                pg = await ctx.new_page()
                await pg.goto(origin + route, wait_until="domcontentloaded")
                if await pg.locator("body.front-home").count():
                    # The new front page lists every entry inside the gate, without a picker.
                    rows = pg.locator(".gate-feed-item")
                    await rows.first.wait_for()
                    directions = {}
                    for number in ("260146", "250418"):
                        directions[number] = await rows.filter(has_text=number).count()
                        if not directions[number]:
                            raise ValueError("Writer missing from the gate: " + number)
                    if await rows.filter(has_text="2601-46").count():
                        raise ValueError("Duplicate writer alias in wall")
                    gates[lang] = directions
                    continue
                await pg.locator('button[data-prison="bergen"]').first.click()
                directions = {}
                for number in ("260146", "250418"):
                    btn = pg.locator(f'button[data-writer="{number}"]')
                    await btn.first.click()
                    await expect(btn.first).to_have_attribute(
                        "aria-pressed", "true", timeout=5000
                    )
                    rows = pg.locator(".prison-entry-list li")
                    await rows.first.wait_for()
                    directions[number] = await rows.count()
                if await pg.locator('button[data-writer="2601-46"]').count():
                    raise ValueError("Duplicate writer alias in wall")
                gates[lang] = directions
            finally:
                await ctx.close()
    article = html.fromstring((root / "public" / names[0]).read_bytes())
    ids = set(article.xpath("//*[@id]/@id"))
    targets = [a[1:] for a in article.xpath('//a[starts-with(@href,"#")]/@href')]
    if not targets or set(targets) - ids:
        raise ValueError("Unresolved article anchors: " + str(set(targets) - ids))
    last = article.xpath("//a[@href]/@href")[-1]
    if last != "Mottakerstatus.html":
        raise ValueError("Published recipient status link changed")
    recipient = html.fromstring((root / "public" / names[1]).read_bytes())
    updated = recipient.xpath("//time/@datetime")
    if updated != ["2026-12-08T10:08:51+01:00"]:
        raise ValueError("Editorial status timestamp changed")
    results = {}
    for width, height, mobile in [(390, 844, True), (1200, 760, False)]:
        ctx = await browser.new_context(
            viewport={"width": width, "height": height},
            is_mobile=mobile,
            has_touch=mobile,
        )
        try:
            pg = await ctx.new_page()
            await pg.goto(origin + "/dagbok/", wait_until="domcontentloaded")
            card = pg.locator('[data-diary-entry-row][href="/' + stem + '"]')
            await card.wait_for()
            dates = [
                await card.get_attribute("data-diary-published"),
                await card.locator("time").get_attribute("datetime"),
            ]
            if dates != ["2026-12-02", "2026-12-03"]:
                raise ValueError("Publication and diary dates changed")
            author = pg.locator("#diary-author")
            await author.select_option("250418")
            await card.wait_for(state="hidden")
            await author.select_option("2601-46" if original else "260146")
            await card.wait_for()
            await pg.locator("#diary-theme").fill("Hit, men ikke lenger")
            await card.wait_for()
            await card.click()
            await pg.wait_for_url("**/" + stem)
            link = pg.locator("a").last
            if await link.get_attribute("href") != last:
                raise ValueError("Recipient link unavailable")
            await link.click()
            await pg.wait_for_url("**/" + stem + last)
            if await pg.locator("time").first.get_attribute("datetime") != updated[0]:
                raise ValueError("Wrong status document")
            results[f"{width}x{height}"] = {
                "author_filter": True,
                "theme_filter": True,
                "status_url": pg.url.removeprefix(origin),
            }
        finally:
            await ctx.close()
    return {
        "source_hashes": hashes,
        "approved_writer_number_correction": amendments,
        "bergen_writer_assignments": gates,
        "entry_filter_mobile_desktop": results,
        "local_anchors": {"checked": len(targets), "missing": []},
        "last_recipient_link": last,
        "separate_editorial_and_publication_dates": {
            "diary_date": dates[1],
            "publication_date": dates[0],
            "public_status_updated": updated[0],
        },
    }
