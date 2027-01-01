"""Check the bilingual split homepage using normal input and emitted browser pixels."""

import hashlib
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.async_api import expect

# The standalone front-page film is distinct from the interactive journey.
FRONT_FILM = "/assets/journey/filmreisen-3c75cabc1da8528a.mp4"
FRONT_FILM_SHA256 = "3c75cabc1da8528ab3e9d3348959dd959759ebefb9409b8d59a37307d0fc7309"


async def opening_artwork(page, manifest):
    """Sample the decoded image shown inside the front frame of this release."""
    locator = page.locator(".home-gallery__art img").first
    if await page.locator("body.front-home").count():
        locator = page.locator("#belt .art").first.locator("img")
    await locator.wait_for(state="visible")
    result = await locator.evaluate(
        """async img => {
          await img.decode();
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 16;
          const context = canvas.getContext('2d');
          context.drawImage(img, 0, 0, 16, 16);
          const sample = context.getImageData(0, 0, 16, 16).data;
          const colors = new Set();
          for (let i = 0; i < sample.length; i += 4) {
            if (sample[i + 3] > 32) colors.add([sample[i],sample[i+1],sample[i+2]].join(','));
          }
          const box = img.getBoundingClientRect();
          return {src:img.currentSrc, width:img.naturalWidth, height:img.naturalHeight,
            painted_width:box.width, painted_height:box.height, sampled_colors:colors.size};
        }"""
    )
    source = result.pop("src")
    path = urlsplit(source).path
    response = await page.request.get(source)
    sha256 = hashlib.sha256(await response.body()).hexdigest()
    if not response.ok or sha256 != manifest[path.lstrip("/")]["sha256"]:
        raise ValueError(f"Front artwork differs from the release image: {path}")
    if min(result["painted_width"], result["painted_height"]) < 48 or result["sampled_colors"] < 8:
        raise ValueError(f"Front frame did not render a detailed image: {result}")
    return dict(result, path=path, sha256=sha256)


async def strokes(page, diamond, count, touch_session):
    await diamond.scroll_into_view_if_needed()
    rect = await diamond.bounding_box()
    if not rect:
        raise ValueError("Hidden diamond control")
    x = rect["x"] + rect["width"] / 2
    y = rect["y"] + rect["height"] / 2
    if touch_session:

        async def dispatch(event, coord=None):
            points = [] if coord is None else [{"x": coord, "y": y, "id": 1}]
            await touch_session.send(
                "Input.dispatchTouchEvent", {"type": event, "touchPoints": points}
            )

        await dispatch("touchStart", x)
        for i in range(count):
            await dispatch("touchMove", x + (21 if i % 2 == 0 else -21))
        await dispatch("touchEnd")
    else:
        await page.mouse.move(x, y)
        await page.mouse.down()
        for i in range(count):
            await page.mouse.move(x + (21 if i % 2 == 0 else -21), y, steps=2)
        await page.mouse.up()


async def inspect_front(pg, locale, origin, manifest, film, width, height):
    mobile = width < 600
    await pg.locator(".five-tools .lang").wait_for()
    await pg.locator("#belt .art img").first.wait_for()
    await pg.evaluate("document.fonts.ready")
    await expect(pg.locator("html")).to_have_attribute("lang", locale)
    routes = {
        "nb": ["/dagbok/", "/rom/inmaite/", "/rom/99-problemer/", "/norge-bak-muren/"],
        "en": ["/en/dagbok/", "/rom/inmaite/?lang=en", "/rom/99-problemer/?lang=en", "/norge-bak-muren/?lang=en"],
    }
    links = pg.locator(".five nav a")
    expected = routes[locale]
    actual = await links.evaluate_all("links=>links.map(a=>a.href.replace(location.origin,''))")
    if actual != expected:
        raise ValueError(f"Incorrect room navigation {locale}: {actual}")
    for index, route in enumerate(expected):
        await expect(links.nth(index)).to_be_visible()
        response = await pg.request.get(origin + route)
        path = urlsplit(route).path.lstrip("/") + "index.html"
        if response.status != 200 or hashlib.sha256(await response.body()).hexdigest() != manifest[path]["sha256"]:
            raise ValueError(f"Room does not match the release: {route}")
    vote = pg.locator(".five-foot a[data-no='/stem/']")
    await expect(vote).to_be_visible()
    if await vote.evaluate("a=>a.href.replace(location.origin,'')") != ("/stem/?lang=en" if locale == "en" else "/stem/"):
        raise ValueError("Wrong vote route")
    geometry = await pg.evaluate("""() => {
        const bounds=s=>{const r=document.querySelector(s).getBoundingClientRect();
            return {x:r.x,y:r.y,w:r.width,h:r.height};};
        return {viewport:[innerWidth,innerHeight],page_width:document.documentElement.scrollWidth,
            gate:bounds('.gate'),gallery:bounds('.hall'),diamond:bounds('.gem'),letter:bounds('#door')};
    }""")
    if geometry["page_width"] > width + 1:
        raise ValueError(f"Horizontal overflow: {geometry}")
    gate, gallery, letter = geometry["gate"], geometry["gallery"], geometry["letter"]
    if not mobile and (abs(gate["w"] - gallery["w"]) > max(8, width * .03)
                       or not gate["x"] < geometry["diamond"]["x"] < gallery["x"]
                       or letter["w"] < width * .25 or letter["h"] < height * .27):
        raise ValueError(f"Incorrect desktop layout: {geometry}")
    if mobile and gate["y"] + gate["h"] > gallery["y"] + 1:
        raise ValueError(f"Rooms overlap on mobile: {geometry}")
    dates = await pg.locator("#door time").evaluate_all("list=>list.map(t=>t.dateTime)")
    if len(dates) < 2 or dates != sorted(dates, reverse=True):
        raise ValueError(f"Diary must show the latest article first: {dates}")
    door = pg.locator("#door")
    await door.focus()
    await pg.keyboard.press("End")
    await pg.wait_for_function("document.querySelector('#door').scrollTop > 0")
    offset = await door.evaluate("e=>e.scrollTop")
    await pg.keyboard.press("Home")
    await pg.wait_for_function("document.querySelector('#door').scrollTop === 0")
    await pg.evaluate("window.scrollTo(0,0)")
    return {"geometry": geometry, "latest_published": dates[0], "diary_scroll": offset, "navigation": actual}


async def inspect_movie(pg, film, mobile):
    video = pg.locator(".sj-film-dialog video")
    keys = []
    for button in (".gem", ".play"):
        opener = pg.locator(button)
        await expect(opener).to_have_attribute("href", film)
        if button == ".gem":
            await opener.focus()
            await pg.keyboard.press("Enter")
        elif mobile:
            await opener.tap()
        else:
            await opener.click()
        if button == ".play" and await pg.locator(".sj-film-options").is_visible():
            await pg.locator(".sj-film-options button").first.click()
        await expect(video).to_be_visible()
        await pg.wait_for_function("(() => { const v=document.querySelector('.sj-film-dialog video'); return v.currentSrc && v.readyState>=2 && !v.seeking && !v.paused && v.currentTime>0.1; })()", timeout=10000)
        source = await video.evaluate("v=>new URL(v.currentSrc).pathname")
        if source != film:
            raise ValueError(f"Incorrect film source: {source}")
        if film == FRONT_FILM and not await video.evaluate(
            "v=>Math.abs(v.duration-338)<0.05 && v.videoWidth===1920 && v.videoHeight===1080"
        ):
            raise ValueError("Unexpected 1080p film duration or dimensions")
        sound = pg.locator(".sj-film-dialog button[aria-pressed]").first
        await sound.click()
        await expect(sound).to_have_attribute("aria-pressed", "true")
        if not await video.evaluate("v=>!v.muted && v.volume>0 && v.videoWidth>0"):
            raise ValueError("Film sound or picture not available")
        close = pg.locator(".sj-film-close")
        if button == ".gem":
            # Native fullscreen can consume Escape before the modal receives it.
            fullscreen = await pg.evaluate("""() => Boolean(document.fullscreenElement ||
                document.webkitFullscreenElement || document.querySelector('video')?.webkitDisplayingFullscreen)""")
            await pg.keyboard.press("Escape")
            keys.append("Escape")
            await pg.wait_for_timeout(300)
            if await video.count():
                if fullscreen:
                    await pg.wait_for_function("""() => !(document.fullscreenElement ||
                        document.webkitFullscreenElement || document.querySelector('video')?.webkitDisplayingFullscreen)""")
                    await pg.keyboard.press("Escape")
                    keys.append("Escape")
                    await pg.wait_for_timeout(300)
                if await video.count():
                    # Test keyboard access to the visible close control on engines
                    # where native Escape does not dispatch a dialog cancel event.
                    await close.focus()
                    await expect(close).to_be_focused()
                    await pg.keyboard.press("Enter")
                    keys.append("close button via Enter")
        else:
            await close.click()
        await expect(video).to_have_count(0)
        await expect(opener).to_be_focused()
    return {"choice_film": film, "diamond_input": ["Enter", *keys, "tap" if mobile else "click"]}


async def inspect_gallery(pg, manifest, mobile):
    hall = pg.locator(".hall")
    await hall.scroll_into_view_if_needed()
    await pg.wait_for_function("document.querySelector('#belt .art img').getBoundingClientRect().width>48")
    if mobile:
        await hall.tap(position={"x": 80, "y": 90})
        await expect(hall).to_have_class("hall on")
    else:
        await hall.hover()
    await expect(hall.locator(".more")).to_be_visible()
    title = await hall.locator("[data-title]").inner_text()
    work = await hall.locator("[data-work]").get_attribute("href")
    share = unquote(await hall.locator("[data-share]").get_attribute("href"))
    if not work or "https://thevoicefrominside.dev" + work not in share:
        raise ValueError(f"Sharing points to an incorrect work: {share}")
    if "motiv=" not in work and work != "/kunstfellesskap/verk/gjenbruk/":
        raise ValueError(f"Sharing points to an incorrect work: {share}")
    artist = hall.locator(".more a").nth(1)
    # Daniel 28.12: the unfinished artist workshop stays out of view; the link must be hidden.
    await expect(artist).to_be_hidden()
    if await artist.evaluate("a=>a.href.replace(location.origin,'')") != ("/en/artist/" if "/en/" in pg.url else "/kunstner/"):
        raise ValueError("Artist link is missing")
    card = hall.locator(".art").first
    # Sample after the first animation frame that reflects the pointer event.
    await pg.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
    transform = await card.evaluate("e=>e.style.transform")
    await pg.wait_for_timeout(250)
    if transform != await card.evaluate("e=>e.style.transform"):
        pointer = await hall.evaluate("""el=>({width:innerWidth,hover:el.matches(':hover'),
            touch:matchMedia('(hover: none)').matches,paused:el.classList.contains('on')})""")
        raise ValueError(f"The carousel did not stop on pointer input: {pointer}")
    if mobile:
        await hall.tap(position={"x": 80, "y": 90})
        await expect(hall).to_have_class("hall")
    else:
        await pg.mouse.move(2, 2)
    await pg.wait_for_function("previous=>document.querySelector('#belt .art').style.transform!==previous", arg=transform)
    return {"gallery_work": work, "gallery_title": title, "share_platform_count": 1, "carousel_paused": True}


async def measure_front(browser, engine, locale, origin, manifest, film, outdir):
    route = "/en/" if locale == "en" else "/"
    archive = {}
    for width, height in ((1440, 900), (390, 844), (320, 640)):
        mobile = width < 600
        ctx = await browser.new_context(viewport={"width": width, "height": height}, is_mobile=mobile,
                                        has_touch=mobile, device_scale_factor=1)
        try:
            pg = await ctx.new_page()
            errors = []
            pg.on("pageerror", lambda exc: errors.append(str(exc)))
            pg.set_default_timeout(10000)
            res = await pg.goto(origin + route, wait_until="domcontentloaded")
            source_hash = hashlib.sha256(await res.body()).hexdigest()
            if res.status != 200 or source_hash != manifest[route.lstrip("/") + "index.html"]["sha256"]:
                raise ValueError("Homepage bytes differ from release source")
            sample = await inspect_front(pg, locale, origin, manifest, film, width, height)
            await pg.wait_for_function("document.querySelector('#belt .art img').getBoundingClientRect().width > 48")
            sample["opening_art"] = await opening_artwork(pg, manifest)
            outdir.mkdir(parents=True, exist_ok=True)
            screenshot = f"home-{engine}-{locale}-{width}.jpg"
            capture = await pg.screenshot(type="jpeg", quality=82, animations="disabled")
            (outdir / screenshot).write_bytes(capture)
            sample.update(source_sha256=source_hash, screenshot=screenshot,
                          screenshot_sha256=hashlib.sha256(capture).hexdigest(), physical_iPhone=False)
            if mobile:
                await pg.locator(".hall").scroll_into_view_if_needed()
                gallery_file = f"gallery-{engine}-{locale}-{width}.jpg"
                gallery_jpeg = await pg.screenshot(type="jpeg", quality=82, animations="disabled")
                (outdir / gallery_file).write_bytes(gallery_jpeg)
                sample.update(gallery_screenshot=gallery_file, gallery_screenshot_sha256=hashlib.sha256(gallery_jpeg).hexdigest())
            sample.update(await inspect_gallery(pg, manifest, mobile))
            await pg.evaluate("window.scrollTo(0,0)")
            sample.update(await inspect_movie(pg, film, mobile))
            if errors:
                raise ValueError(f"Homepage JavaScript errors: {errors}")
            archive[str(width)] = sample
        finally:
            await ctx.close()
    return archive


async def measure(browser, engine, locale, origin, manifest, film, outdir):
    if "assets/front/v4/forside.mjs" in manifest:
        if manifest[FRONT_FILM.lstrip("/")]["sha256"] != FRONT_FILM_SHA256:
            raise ValueError("The front-page film differs from the approved V11 file")
        return await measure_front(browser, engine, locale, origin, manifest, FRONT_FILM, outdir)
    route = "/en/" if locale == "en" else "/"
    archive = {}
    gate_test = (
        (Path(__file__).parent / "measure-gate.js")
        .read_text()
        .strip()
        .removesuffix(";")
    )
    for width, height in ((1440, 900), (390, 844), (320, 640)):
        mobile = width < 600
        ctx = await browser.new_context(
            viewport={"width": width, "height": height},
            is_mobile=mobile,
            has_touch=mobile,
            device_scale_factor=1,
        )
        try:
            pg = await ctx.new_page()
            errors = []
            pg.on("pageerror", lambda exc: errors.append(str(exc)))
            res = await pg.goto(origin + route, wait_until="domcontentloaded")
            if res.status != 200:
                raise ValueError("Homepage did not load")
            source_hash = hashlib.sha256(await res.body()).hexdigest()
            if source_hash != manifest[route.lstrip("/") + "index.html"]["sha256"]:
                raise ValueError("Homepage bytes differ from release source")
            await pg.locator(".portal-enhanced").wait_for()
            latest = pg.locator("[data-latest-published]").first
            await latest.wait_for(state="attached")
            await pg.locator(".home-gallery__frame").first.wait_for(state="attached")
            await pg.evaluate("document.fonts.ready")
            art = None if mobile else await opening_artwork(pg, manifest)
            capture = await pg.screenshot(
                type="jpeg", quality=82, animations="disabled"
            )
            outdir.mkdir(parents=True, exist_ok=True)
            screenshot = f"home-{engine}-{locale}-{width}.jpg"
            (outdir / screenshot).write_bytes(capture)
            geometry = await pg.evaluate(
                """() => {
                const bounds=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();
                  return {x:r.x,y:r.y,w:r.width,h:r.height};};
                return {viewport:[innerWidth,innerHeight],page_width:document.documentElement.scrollWidth,
                  gate:bounds('[data-home-prison]'),gallery:bounds('[data-home-gallery]'),diamond:bounds('#portal-diamond'),letter:bounds('.sketch-letter')};
            }"""
            )
            if not mobile:
                room = geometry["gallery"]
                gate_box = geometry["gate"]
                if abs(gate_box["w"] - room["w"]) > max(8, width * 0.03):
                    raise ValueError(f"Desktop wings differ in width: {geometry}")
                letter = geometry["letter"]
                if letter["w"] < width * 0.25 or letter["h"] < height * 0.27:
                    raise ValueError(
                        f"The diary extract is not a prominent desktop entry: {geometry}"
                    )
            if geometry["page_width"] > width + 1:
                raise ValueError(f"Horizontal page overflow: {geometry}")
            if not mobile and not (
                geometry["gate"]["x"]
                < geometry["diamond"]["x"]
                < geometry["gallery"]["x"]
            ):
                raise ValueError(
                    f"Wrong desktop order for prison, diamond and gallery: {geometry}"
                )
            if mobile:
                room_links = pg.locator("[data-room-link]")
                if await room_links.count() < 2:
                    raise ValueError("Mobile room navigation is incomplete")
                await pg.locator('[data-room-link="prison"]').first.tap()
            date = pg.locator(".prison-datebar input[type=date]").first
            newest = await latest.locator("time").get_attribute("datetime")
            await expect(date).to_have_value(newest)
            observer = await pg.evaluate_handle(gate_test)
            await pg.locator('[data-step="previous"]').first.click()
            motion = await observer.evaluate("handle=>handle.finished")
            await observer.dispose()
            await expect(date).not_to_have_value(newest)
            await latest.click()
            await expect(date).to_have_value(newest)

            diamond = pg.locator("#portal-diamond")
            choices = pg.locator("#portal-choices")
            await expect(choices).to_be_hidden()
            wall = pg.locator(".portal-wall")
            controls = "keyboard"
            if not mobile or engine == "chromium":
                touch_session = await ctx.new_cdp_session(pg) if mobile else None
                try:
                    await strokes(pg, diamond, 4, touch_session)
                    await expect(wall).to_have_attribute(
                        "data-diamond-state", "embedded"
                    )
                    await strokes(pg, diamond, 7, touch_session)
                    await expect(wall).to_have_attribute("data-diamond-state", "free")
                    await expect(choices).to_be_hidden()
                    await strokes(pg, diamond, 3, touch_session)
                    await expect(choices).to_be_visible()
                    await pg.locator("[data-portal-dismiss]").click()
                    await expect(choices).to_be_hidden()
                    controls = (
                        "native-touch" if mobile else "mouse"
                    ) + " 4/reset,7,3; keyboard"
                finally:
                    if touch_session:
                        await touch_session.detach()
            await diamond.focus()
            await pg.keyboard.press("Enter")
            await expect(choices).to_be_visible()
            for kind in ("sound", "quiet"):
                href = await choices.locator(
                    f'[data-portal-film="{kind}"]'
                ).get_attribute("href")
                if href != film:
                    raise ValueError(
                        f"Diamond choice {kind} points to {href} instead of {film}"
                    )
            await pg.keyboard.press("Escape")
            await expect(choices).to_be_hidden()
            gallery_capture = {}
            if mobile:
                await pg.locator('[data-room-link="gallery"]').first.tap()
                art = await opening_artwork(pg, manifest)
                await pg.wait_for_function(
                    """() => {
                      const r = document.querySelector('.home-gallery__frame').getBoundingClientRect();
                      return r.x >= -1 && r.right <= visualViewport.width + 1;
                    }"""
                )
                gallery_jpeg = await pg.screenshot(type="jpeg", quality=82, animations="disabled")
                gallery_file = f"gallery-{engine}-{locale}-{width}.jpg"
                (outdir / gallery_file).write_bytes(gallery_jpeg)
                gallery_capture = {
                    "gallery_screenshot": gallery_file,
                    "gallery_screenshot_sha256": hashlib.sha256(gallery_jpeg).hexdigest(),
                }
            gallery = pg.locator("[data-home-gallery]")
            stage = gallery.locator(".home-gallery__stage")
            await stage.scroll_into_view_if_needed()
            rect = await stage.bounding_box()
            if not rect:
                raise ValueError("Gallery has no visible interaction surface")
            # A real pointer can meet a moving frame. Locator.hover() waits for it to stop.
            x = rect["x"] + rect["width"] * 0.5
            y = rect["y"] + rect["height"] * 0.46
            if mobile:
                await pg.touchscreen.tap(x, y)
                await expect(gallery.locator(".home-gallery__hold")).to_have_attribute(
                    "aria-pressed", "true"
                )
            else:
                await pg.mouse.move(x, y)
            artist = gallery.locator(".home-gallery__artist summary")
            await artist.click()
            await expect(gallery.locator(".home-gallery__artist-info")).to_be_visible()
            await gallery.locator(".home-gallery__share summary").click()
            links = gallery.locator(".home-gallery__platforms a")
            work = await gallery.get_attribute("data-work")
            if (
                not work
                or await links.count() < 3
                or "work=" + work
                not in unquote(await links.first.get_attribute("href"))
            ):
                raise ValueError(
                    "Sharing does not identify the currently displayed work"
                )
            if errors:
                raise ValueError(f"Homepage JavaScript errors: {errors}")
            archive[str(width)] = {
                "geometry": geometry,
                "horizontal_gate_slide": motion,
                "latest_published": newest,
                "choice_film": film,
                "diamond_input": controls,
                "gallery_work": work,
                "opening_art": art,
                "share_platform_count": await links.count(),
                "source_sha256": source_hash,
                "screenshot": screenshot,
                "screenshot_sha256": hashlib.sha256(capture).hexdigest(),
                **gallery_capture,
                "physical_iPhone": False,
            }
        finally:
            await ctx.close()
    return archive
