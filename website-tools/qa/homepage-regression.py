"""Check the bilingual split homepage using normal input and emitted browser pixels."""

import hashlib
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.async_api import expect


async def opening_artwork(page, manifest):
    """Sample the decoded image shown inside the front frame of this release."""
    locator = page.locator(".home-gallery__art img").first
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


async def measure(browser, engine, locale, origin, manifest, film, outdir):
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
