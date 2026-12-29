"""Checks for existing December diary requirements retained in the production gate."""

from pathlib import Path
import hashlib, json, re, subprocess
from lxml import html
from playwright.async_api import expect


# The approved newsletter block may be appended below an article, and nothing else.
# Its two exact forms, Norwegian and English, are pinned here; the article bytes above it
# stay locked against the archive exactly as before.
SUBSCRIBE_BLOCK = re.compile(rb'<div class="ppt-subscribe">.*?</div>\n', re.S)
# The cookieless visit-count tag: this exact byte string, at most once per page.
MEASUREMENT_TAG = b'<script defer src="/_vercel/insights/script.js"></script>'
SUBSCRIBE_APPROVED = {
    "2bddec203017791a2d41d966fe279ada5b69d5f744bbd44e53208dae1ba63347",
    "6a3e254eafde535d1ca4449332a48e9514d3dcbca59b1adcf6aac92677369e60",
}


# The owner's instruction, 26 December 2026: the links to the old X and Facebook accounts
# are removed, and "follow on Facebook" points to the new page. Each form below is exact
# and applies at most once per article; the discussion sections are pinned by checksum.
OLD_SECTION = re.compile(rb'<section class="social-discussion-links[^"]*"[^>]*>(?:(?!</section>).)*?</section>', re.S)
OLD_SECTIONS_REMOVED = {
    "10472cf95e8ca86762411c7f67c45b3215e72244c8e0064621dd8e80e5ff10bf",
    "2c3a1d05ac74aaa0e83cd3f29c98bad43a269256614135a652b7357232b04d3c",
    "35571423ede490ebf1185260fa976cab92dc68712de66e7febf45a8f46f21d8a",
    "69e4f79c3421238935c6f760adb5037afb9fae9f896e0ddceff3a4c1e4019083",
    "6cf6b0d29fb2f141f36cf567a210cdf902369231c151156d12c866f5db033b0e",
    "a5fa7d1e231072e62c393939fe3f58855346e58a037c11504c871ec97714c810",
    "b1443d9bd973c1829404a8d3637bc8d38c15aa8fc6185a0d20cf93723226d994",
    "ef8eb5e6aebda3f33d90b61fd49c40e58dc3c68a977909bf88efd40dfaf0b7cb",
}
NEW_PAGE = b"https://www.facebook.com/profile.php?id=61598232475500"
OLD_PAGE = b"https://facebook.com/1419948764543987"


def without_old_accounts(content):
    found = OLD_SECTION.search(content)
    if found and hashlib.sha256(found.group(0)).hexdigest() in OLD_SECTIONS_REMOVED:
        content = content.replace(found.group(0), b"", 1)
    for label in ("Følg på", "Follow on"):
        x = f'<a href="https://x.com/innsatt260146" target="_blank" rel="noopener noreferrer">{label} X</a>'
        page = f'" target="_blank" rel="noopener noreferrer">{label} Facebook</a>'.encode()
        content = content.replace(x.encode(), b"", 1)
        content = content.replace(b'<a href="' + OLD_PAGE + page, b'<a href="' + NEW_PAGE + page, 1)
    return content


# Exact pre-redaction and combined file hashes, independent of the generated manifest.
# 29 December 2026, owner's instruction: in the LAR entry the initial is replaced by an
# alias and the reference to chapter 9 is removed. Approved by the owner as final.
PRIVACY_REVISIONS = {
    "dagbok/lar-bak-murene/index.html": [
        "6fe71ef9ab1570bceed77e9c6185a8d997419609d996abadbd7bf463dcaa3a50",
        "3a782d4e7a6b04acf4c8c24186488461a9d5d408ba18ad6cece47bb29dc127cd"
    ],
    "en/dagbok/lar-bak-murene/index.html": [
        "d77dad7ac9c8f0a16ab832bcdab0b99aa578f2cebc2ac40190e76fc3c7bc5154",
        "b7ed890618d991f82948809aa7dec931adc7c6ce2ed03d19d11dd54edbcc59bb"
    ],
    "dagbok/2026-11-07-gi-joe/index.html": [
        "e5521943c3b280b7bb1e9a7bc7a02ba337556042b52bca39d53a14314c65457d",
        "037b492e143d629ee58842f68cde6e3c05e63857c802bca51621c8d456f51d4d"
    ],
    "dagbok/2026-11-09-vi-krever-svar/index.html": [
        "cc6afb74d02dc8081d570bbe6c1ee7c2139619b71a5beb3020645216f2f675cd",
        "cc76301197091956c8e36415cf36d93bb56c89a62d1290f3cc810407fba1e0d9"
    ],
    "dagbok/2026-11-11-o-dog/index.html": [
        "626579553e146f66451e3928dac2ea820897e85c498a82fe6c9ec45936ddcb1a",
        "84883dd3f002ca4d45eb8470c0287a722090c5c32253c6c7ef57b0e0590d5b0b"
    ],
    "dagbok/hit-men-ikke-lenger/index.html": [
        "0dec4ff6c941828621763145b47802f1c0d4d8b7610b12e2bf2712483a0703f1",
        "55c724105fd2778287f21592f71e8f66d3fb101b034ffafcf5193e81ca7698ec"
    ],
    "dagbok/skoleplassen/index.html": [
        "cb7faa0a9e77593191b8ea78b079a619ad21a67996601c3b931c7a580a8be7b4",
        "1f800d5f837a9f77fe70468909acaf62d6f6d867e46f11b257ed62f94fd3c43d"
    ],
    "dagbok/trening/index.html": [
        "da64369e5b6acd8be939060d1f369cfae54d109e5d6071c26c83806aeb67ddd0",
        "5ac2694298919261299ebbef1190e366f047c13ec975d6f4d40a9db9fb24f9b5"
    ],
    "dagbok/treningsbeltet/index.html": [
        "854230dc4cd2ab832f549dc6447b7b008b1c90f7333b94664bb0067cc165eac1",
        "82f311fea9cb7d2ec3e0f2f4c3b04439315864fbd70c52bbe9855c5d00af2cb1"
    ],
    "en/dagbok/2026-11-07-gi-joe/index.html": [
        "fecd2f68a2615704958f4c133c4236444d1d62a92f4a17e84d8ea9f6b57e40ae",
        "f17abadb48e4563c5b81ae0d8c5276d373b592bb57030ffd56f6aa2f03b47805"
    ],
    "en/dagbok/2026-11-09-vi-krever-svar/index.html": [
        "54c1e0f9596532097127467fb1048ee53176db8d9aa8fe0922f9077dc3748d8c",
        "5e47f7c9c23a658d13e9e923cb993349a4252b50524a272381c28f5a2243302f"
    ],
    "en/dagbok/2026-11-11-o-dog/index.html": [
        "55ad9a1ac6bf837a860117f17c987ee35ee45538102ed0005e14e20a13586177",
        "b4e568adfaa10e834d94f6186511ae7963285bf7837994a6ac1bd393d41234e4"
    ],
    "en/dagbok/skoleplassen/index.html": [
        "19d2a89961ead3f4b0c3482da674d6cc323d7f8faa2ada57e9087bb123d94777",
        "a700b9796944771346eb1f668bc06a41d0c6cec6e486489c9bf678e59c2039c2"
    ],
    "en/dagbok/trening/index.html": [
        "b2e6940c74adeb4de3ac8ecb5007d9e4b31257409d0540870fa125ffbb268cf6",
        "7de936823edb75889e41070b048e237fa239f9733375a4b81011b36c825a3968"
    ],
    "en/dagbok/treningsbeltet/index.html": [
        "016c93d73879f7e419618c206fdb7c5406b717bef3692d438a37422515823760",
        "87ee53b4f5d214c9cb3316628e25e9239f99c609596d9020fbdaed6ddcc69958"
    ]
}

# Withdrawn on the owner's instruction, 26 December 2026. The pages must stay gone,
# and other articles may differ only by losing this exact link, exactly once.
WITHDRAWN = {
    "dagbok/fanger-til-gjenbruk/index.html",
    "en/dagbok/fanger-til-gjenbruk/index.html",
}
WITHDRAWN_LINKS = {
    "dagbok": '<li><a data-diary-entry href="/dagbok/fanger-til-gjenbruk/">Dokumentdato 17.10.2026 · Innsatt 260146 · Fanger til gjenbruk</a></li>'.encode(),
    "en": '<li><a data-diary-entry href="/en/dagbok/fanger-til-gjenbruk/">Document date 17.10.2026 · Prisoner 260146 · Prisoners for Reuse</a></li>'.encode(),
}
WITHDRAWN_REFERENCE = '<div class="refs"><a href="https://thevoicefrominside.dev/dagbok/fanger-til-gjenbruk/">Forfatterens tidligere fortelling · Fanger til gjenbruk</a></div>'.encode()

# One passage withdrawn by its author on the same date: the text between two exact
# markers must match this checksum before it is dropped. Its labels follow it.
WITHDRAWN_PASSAGE = {
    "dagbok/nar-dorene-til-kunnskapen-stenges/index.html": (
        "Alle jeg har brukt?</p>", "<p>De kjenner også metoden",
        "e9092ecb422909d3f596deb5c3e3850b442b8160cdc7c5021ef122244cebe137",
        (("Dagbok og svart fantasi", "Dagbok"),),
    ),
    "en/dagbok/nar-dorene-til-kunnskapen-stenges/index.html": (
        "unavailable at the same time.", "</p>",
        "7d866821d461d014772f4ddf86cd8d07ed3a7cbaf541e202c33b3c9a6e5b66c8",
        (("A diary excerpt and dark fantasy", "A diary excerpt"), ("Diary and dark fantasy", "Diary")),
    ),
}

def without_withdrawn(path, content):
    """Apply the one approved link removal to an otherwise exact article."""
    if path == "dagbok/hit-men-ikke-lenger/index.html":
        link = WITHDRAWN_REFERENCE
    else:
        link = WITHDRAWN_LINKS[path.split("/")[0]]
    count = content.count(link)
    if count > 1:
        raise ValueError("Ambiguous withdrawn link " + path)
    content = content.replace(link, b"")
    if path in WITHDRAWN_PASSAGE:
        start, end, checksum, labels = WITHDRAWN_PASSAGE[path]
        head, rest = content.split(start.encode(), 1)
        passage, tail = rest.split(end.encode(), 1)
        if hash256(passage) != checksum:
            raise ValueError("Unexpected withdrawn passage " + path)
        content = head + start.encode() + end.encode() + tail
        for before, after in labels:
            content = content.replace(before.encode(), after.encode())
    return content



# The owner's instruction, 28 December 2026: diary pages may additionally carry the critical
# questions, the illustration, the new menu and the two tidy-up scripts. Each form is pinned
# by checksum per page. Removing them must give back exactly the previously approved page,
# so the article text stays locked.
ADDITIONS = json.loads(
    (Path(__file__).parent / "approved-diary-additions.json").read_text(encoding="utf-8")
)
TIDY_SCRIPTS = (
    b'<script defer src="/assets/room-top.js"></script>'
    b'<link rel="stylesheet" href="/assets/rydding.css">'
    b'<script defer src="/assets/rydding.js"></script>'
)
ADDITION_PATTERNS = {
    "questions": re.compile(rb"<!-- ki-sporsmal -->.*?<!-- /ki-sporsmal -->", re.S),
    "illustration": re.compile(rb'<figure class="sfi-illustrasjon">.*?</figure>', re.S),
    "menu": re.compile(rb'<nav class="sfi-navigation".*?</nav>', re.S),
}


def without_additions(path, content):
    """Take the approved additions, and nothing else, off one diary page."""
    approved = ADDITIONS.get(path)
    if approved is None:
        return content
    # The recipient status page carries the same scripts without room-top.js.
    tidy = TIDY_SCRIPTS
    if path.endswith("Mottakerstatus.html"):
        tidy = tidy[tidy.index(b"<link"):]
    if content.count(tidy) > 1:
        raise ValueError("Repeated tidy-up scripts " + path)
    content = content.replace(tidy, b"", 1)
    for name, pattern in ADDITION_PATTERNS.items():
        found = pattern.findall(content)
        if not found:
            continue
        if len(found) > 1 or hashlib.sha256(found[0]).hexdigest() != approved.get(name):
            raise ValueError("Unapproved " + name + " " + path)
        previous = approved["previous_menu"].encode() if name == "menu" else b""
        content = content.replace(found[0], previous, 1)
    return content


def hash256(data):
    return hashlib.sha256(data).hexdigest()


# 29 December: verified caption removals, image labels and heading placement.
# Pin both complete files. The existing archival checks still apply to the
# pre-layout version, and the published bytes are checked against the new hash.
PRESENTATION_BASE = "53bbbff3b36bb4104c54ba56bf521129b166c6fc"
PRESENTATION = json.loads(
    Path(__file__).with_name("approved-diary-presentation.json").read_text(encoding="utf-8")
)


def before_presentation(path, content):
    revision = PRESENTATION.get(path)
    if revision is None:
        return content
    if hash256(content) != revision["after"]:
        raise ValueError("Unexpected diary presentation change " + path)
    previous = subprocess.check_output(
        ["git", "show", f"{PRESENTATION_BASE}:website/public/{path}"],
        cwd=Path(__file__).resolve().parent,
    )
    if hash256(previous) != revision["before"]:
        raise ValueError("Incorrect diary presentation reference " + path)
    return previous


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
        if not original and path in WITHDRAWN:
            if (root / "public" / path).exists() or path in manifest:
                raise ValueError("Withdrawn article is public again " + path)
            continue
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
        article = content
        if not original:
            article = before_presentation(path, content)
            found = SUBSCRIBE_BLOCK.search(article)
            if found:
                if hash256(found.group(0)) not in SUBSCRIBE_APPROVED:
                    raise ValueError("Unapproved newsletter block " + path)
                article = article.replace(found.group(0), b"", 1)
                if SUBSCRIBE_BLOCK.search(article):
                    raise ValueError("Repeated newsletter block " + path)
            if article.count(MEASUREMENT_TAG) > 1:
                raise ValueError("Repeated measurement tag " + path)
            article = article.replace(MEASUREMENT_TAG, b"", 1)
            article = without_additions(path, article)
        if not original and path in PRIVACY_REVISIONS:
            before, after = PRIVACY_REVISIONS[path]
            if hash256(expected) != before or hash256(article) != after:
                raise ValueError("Unexpected privacy revision " + path)
        elif article != (expected if original else without_old_accounts(without_withdrawn(path, expected))):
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
            # The filters sit folded behind "Search the diary"; open it as a reader would.
            fold = pg.locator("details.diary-sok > summary")
            if await fold.count():
                await fold.click()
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
            try:
                await link.click()
            except Exception:
                # Diagnostics only: the failure still stands.
                print("LINK-DIAG", await link.evaluate("""a=>{const b=a.getBoundingClientRect(),
                  t=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
                  return JSON.stringify({link:[b.x,b.y,b.width,b.height],hit:t&&t.tagName,scrollY,inner:[innerWidth,innerHeight],
                  page:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
                  visual:[visualViewport.offsetTop,visualViewport.scale]})}"""))
                raise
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
