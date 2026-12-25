"""Checks for existing December diary requirements retained in the production gate."""

from pathlib import Path
import hashlib, json
from lxml import html
from playwright.async_api import expect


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
            if expected.count(byline) == 1 and content == expected.replace(
                byline, updated, 1
            ):
                expected = expected.replace(byline, updated, 1)
                confirmed_byline = True
        checked = hash256(content)
        if checked != manifest[path]["sha256"] or content != expected:
            raise ValueError("Unapproved article-byte change " + path)
        hashes[path] = checked
        if old != expected:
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
