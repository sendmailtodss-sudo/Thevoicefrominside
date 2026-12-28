#!/usr/bin/env python3
"""Capture fresh release-acceptance evidence from unmodified local HTTP responses."""
import base64
import argparse
import asyncio
import hashlib
import importlib.util
import json
import os
import subprocess
import traceback
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from aiohttp import web
from playwright.async_api import async_playwright

QA = Path(__file__).resolve().parent
ASSETS = {
    "assets/journey/" + name
    for name in (
        "hero.css",
        "hero.js",
        "journey.css",
        "journey.js",
        "frame-runtime.mjs",
        "timeline.mjs",
    )
}
FRAME = (QA / "measure-frame.js").read_text().strip().removesuffix(";")
OFFLINE_COMPARE = (QA / "compare-extracted.js").read_text().strip().removesuffix(";")


@lru_cache(maxsize=24)
def source_frame(path, index):
    result = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-threads",
            "2",
            "-i",
            path,
            "-vf",
            f"select=eq(n\\,{index})",
            "-frames:v",
            "1",
            "-threads",
            "1",
            "-f",
            "image2pipe",
            "-vcodec",
            "png",
            "pipe:1",
        ],
        check=True,
        stdout=subprocess.PIPE,
    )
    require(result.stdout.startswith(b"\x89PNG"), f"FFmpeg frame {index} missing")
    return "data:image/png;base64," + base64.b64encode(result.stdout).decode()


GEOMETRY = """() => {
  const root=document.querySelector('[data-journey]'),hero=root.querySelector('.sj-hero'),r=root.getBoundingClientRect();
  const t=new DOMMatrix(getComputedStyle(hero).transform==='none'?undefined:getComputedStyle(hero).transform);
  const nav=parseFloat(getComputedStyle(root).getPropertyValue('--sj-nav-height'))||0;
  return {hero_width:hero.getBoundingClientRect().width, viewport_width:visualViewport.width,
    viewport_height:visualViewport.height, scale_x:Math.hypot(t.a,t.b),scale_y:Math.hypot(t.c,t.d), scrollY,
    rootProgress:-r.top/Math.max(1,root.offsetHeight-innerHeight),rootHeight:root.offsetHeight,actualTop:root.querySelector('.sj-stage').getBoundingClientRect().top};
}"""
STATE = """() => {const d=document.querySelector('[data-journey]')?.dataset; return d?Object.fromEntries(['frameIndices','frameScenes','frameEvidence','pending','requestedScene','visibleScene','origin','quiet','video','requestedEpoch','presentedEpoch'].map(k=>[k,d[k]])):null;}"""


def digest(data):
    return hashlib.sha256(data).hexdigest()


def stamp():
    return datetime.now(timezone.utc).isoformat()


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def require(value, message):
    if not value:
        raise ValueError(message)


@lru_cache
def probe_pts(file):
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_frames",
            "-show_entries",
            "frame=best_effort_timestamp_time",
            "-of",
            "json",
            str(file),
        ],
        capture_output=True,
        check=True,
    )
    return [
        float(i["best_effort_timestamp_time"])
        for i in json.loads(result.stdout)["frames"]
    ]


def make_app(public):
    async def asset(request):
        file = (public / request.match_info["asset"]).resolve()
        if not file.is_relative_to(public):
            raise web.HTTPForbidden()
        if file.is_dir():
            file = file / "index.html"
        if not file.is_file():
            raise web.HTTPNotFound()
        return web.FileResponse(file)

    async def events(request):
        payload = json.dumps(
            {
                "method": request.method,
                "url": request.path,
                "body": await request.json(),
                "headers": dict(request.headers),
            }
        ).encode()
        proc = await asyncio.create_subprocess_exec(
            "node",
            str(QA / "serve-api.cjs"),
            str(public.parent),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
        )
        stdout, _ = await proc.communicate(payload)
        if proc.returncode:
            raise web.HTTPInternalServerError()
        out = json.loads(stdout)
        return web.Response(
            status=out["status"], headers=out["headers"], body=out["body"].encode()
        )

    app = web.Application()
    app.router.add_post("/api/events", events)
    app.router.add_get("/{asset:.*}", asset)
    return app


async def reference(page, expected, scenes, public, manifest):
    await page.wait_for_function(
        """id=>{const d=document.querySelector('[data-journey]').dataset;
        return d.pending==='false' && d.frameScenes===id && d.requestedEpoch===d.presentedEpoch && /^[0-9]+$/.test(d.frameIndices);}""",
        arg=expected,
        timeout=20000,
    )
    scene = scenes[expected]
    out = await page.evaluate(
        FRAME,
        {
            "scene": expected,
            "fps": scene["frameRate"],
            "contain": scene.get("portraitFit") == "contain",
        },
    )
    path = out["source"].lstrip("/")
    require(
        path
        in {scene.get("video", "").lstrip("/"), scene.get("videoLow", "").lstrip("/")},
        "Unknown scene source " + path,
    )
    out["source_sha256"] = digest((public / path).read_bytes())
    require(
        out["source_sha256"] == manifest[path]["sha256"], "Source differs from manifest"
    )
    out["ffmpeg_pts"] = (await asyncio.to_thread(probe_pts, public / path))[
        out["frame"]
    ]
    out["pts_matches"] = (
        out["runtime_media_time"] is not None
        and abs(out["runtime_media_time"] - out["ffmpeg_pts"]) < 0.001
    )
    encoded = await asyncio.to_thread(source_frame, str(public / path), out["frame"])
    out["ffmpeg_pixels"] = await page.evaluate(
        OFFLINE_COMPARE,
        {"png": encoded, "contain": scene.get("portraitFit") == "contain"},
    )
    out["picture_matches"] = (
        out["reference_mae"] <= 5
        and out["nonblack_ratio"] >= 0.05
        and out["ffmpeg_pixels"]["luma_correlation"] >= 0.95
    )
    require(
        out["picture_matches"]
        and (out["evidence"] != "verified-rvfc" or out["pts_matches"]),
        f"Frame reference disagreement: {out}",
    )
    return out


async def binary_range(page, origin, path, size, manifest, public):
    r = await page.request.get(origin + path, headers={"Range": f"bytes=0-{size-1}"})
    data = await r.body()
    with (public / path.lstrip("/")).open("rb") as stream:
        expected = stream.read(size)
    length = manifest[path.lstrip("/")]["bytes"]
    require(
        r.status == 206
        and r.headers.get("content-range") == f"bytes 0-{size-1}/{length}"
        and data == expected,
        f"Wrong media range {path}: {r.status}",
    )
    return [r.status, r.headers["content-range"], len(data)]


async def desktop_wheel(browser, locale, origin, entry, first):
    ctx = await browser.new_context(
        viewport={"width": 1200, "height": 760},
        has_touch=False,
        is_mobile=False,
        device_scale_factor=1,
        locale=locale,
    )
    page = await ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    try:
        await page.goto(origin + entry, wait_until="domcontentloaded")
        await page.locator(".sj-gateway-film:enabled").click()
        await page.wait_for_function(
            "id=>{const d=document.querySelector('[data-journey]').dataset;return d.frameScenes===id&&d.pending==='false'}",
            arg=first,
        )
        frame = lambda: page.evaluate(
            "Number(document.querySelector('[data-journey]').dataset.frameIndices)"
        )
        png = lambda: page.evaluate(
            "document.querySelector('.sj-frame-hold').toDataURL()"
        )
        initial = await frame()
        positions = [await page.evaluate("scrollY")]
        indices = [initial]
        hashes = []
        await page.mouse.move(600, 320)
        for delta in (180, -80):
            await page.mouse.wheel(0, delta)
            try:
                await page.wait_for_function(
                    """([old,sign,scene])=>{const d=document.querySelector('[data-journey]').dataset;
                    return d.pending==='false'&&d.frameScenes===scene&&(Number(d.frameIndices)-old)*sign>0;}""",
                    arg=[indices[-1], 1 if delta > 0 else -1, first],
                    timeout=12000,
                )
            except Exception as error:
                state = await page.evaluate(STATE)
                position = await page.evaluate("scrollY")
                raise ValueError(
                    f"Wheel {delta} from positions {positions} and frames {indices} "
                    f"reached scrollY={position}, state={state}."
                ) from error
            await page.wait_for_timeout(320)
            positions.append(await page.evaluate("scrollY"))
            indices.append(await frame())
            hashes.append(digest((await png()).encode()))
        await page.wait_for_timeout(420)
        same = digest((await png()).encode()) == hashes[-1]
        require(
            same
            and not errors
            and hashes[0] != hashes[1]
            and positions[1] > positions[2] > positions[0]
            and indices[1] > indices[2] > indices[0],
            f"Desktop wheel or stop failed {positions} {indices} {errors}",
        )
        return dict(
            initial=indices[0],
            forward=indices[1],
            backward=indices[2],
            scrollY=positions,
            viewport=[1200, 760],
            forward_png_data_url_sha256=hashes[0],
            backward_png_data_url_sha256=hashes[1],
            hold_same_png=same,
        )
    finally:
        await ctx.close()


async def measure(engine, browser, locale, root, origin, outdir, homepage=False):
    public = root / "public"
    mf = (root / "PUBLIC-SHA256.json").read_bytes()
    manifest = json.loads(mf)
    story = json.loads((public / "assets/journey/manifest.json").read_text())
    scenes = {s["id"]: s for s in story["scenes"]}
    first = next(s["id"] for s in story["scenes"] if s.get("video"))
    entry = "/filmreisen/" if locale == "nb" else "/en/filmreisen/"
    proof = dict(
        schema=1,
        status="FAIL",
        engine=engine,
        synthetic=False,
        file_overrides=False,
        manifest_sha256=digest(mf),
        entry=entry,
        browser_version=browser.version,
        geometry=[],
        hops=[],
        errors=[],
        loaded_files={},
        environment="Headless Linux, 390 x 844 mobile viewport, touch emulation and DPR 1. No physical device.",
    )
    ctx = await browser.new_context(
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
        device_scale_factor=1,
        locale="nb-NO" if locale == "nb" else "en-GB",
    )
    page = await ctx.new_page()
    tasks = []

    async def record(r):
        name = urlsplit(r.url).path.lstrip("/")
        if r.url.startswith(origin + "/") and name in ASSETS:
            require(r.status == 200, "Asset failed " + name)
            proof["loaded_files"][name] = digest(await r.body())

    page.on("response", lambda r: tasks.append(asyncio.create_task(record(r))))
    page.on("pageerror", lambda exc: proof["errors"].append(str(exc)))

    def check_http(r):
        if not r.url.startswith(origin + "/") or r.status < 400:
            return
        route = urlsplit(r.url).path
        if (
            route == "/api/events"
            and r.status == 503
            and not (root / "api/events.js").exists()
        ):
            proof.setdefault("unavailable_backend", []).append(
                {
                    "path": route,
                    "status": r.status,
                    "scope": "Production migration handler. No analytics delivery.",
                }
            )
        elif route == "/_vercel/insights/script.js" and r.status == 404:
            proof.setdefault("unavailable_backend", []).append(
                {
                    "path": route,
                    "status": r.status,
                    "scope": "Served by Vercel in production only. Verified on the live domain.",
                }
            )
        else:
            proof["errors"].append(f"HTTP {r.status} {route}")

    page.on("response", check_http)
    try:
        res = await page.goto(origin + entry, wait_until="domcontentloaded")
        require(res and res.status == 200, "Missing published journey")
        proof["loaded_entry_sha256"] = digest(await res.body())
        require(
            proof["loaded_entry_sha256"]
            == manifest[entry.strip("/") + "/index.html"]["sha256"],
            "Entry hash mismatch",
        )
        await page.locator(".sj-gateway-film:enabled").wait_for(timeout=20000)
        await page.wait_for_timeout(900)
        for y in (0, 55, 75):
            await page.evaluate('y=>window.scrollTo({top:y,behavior:"instant"})', y)
            await page.wait_for_timeout(120)
            g = await page.evaluate(GEOMETRY)
            proof["geometry"].append(g)
            require(
                abs(g["scrollY"] - y) <= 1
                and abs(g["hero_width"] - g["viewport_width"]) <= 1
                and abs(g["scale_x"] - 1) <= 0.001
                and abs(g["scale_y"] - 1) <= 0.001,
                "Gateway geometry mismatch",
            )
        for label, sizes in (
            ("resize", [(390, 730), (390, 844)]),
            ("orientation", [(844, 390), (390, 844)]),
        ):
            g = [await page.evaluate(GEOMETRY)]
            for w, h in sizes:
                await page.set_viewport_size({"width": w, "height": h})
                started = await page.evaluate("performance.now()")
                # WebKit can expose the new dimensions before it presents the restored scroll.
                # Record completion latency, and require the same position tolerance as before.
                # Daniel 28.12: up to 3 px is accepted after the height-only change (WebKit nb
                # keeps a 2 px offset). Every other size keeps the old limit.
                try:
                    await page.wait_for_function(
                        """([w,h,progress])=>{
                            const r=document.querySelector('[data-journey]'),rect=r.getBoundingClientRect();
                            const position=-rect.top/Math.max(1,r.offsetHeight-innerHeight);
                            return innerWidth===w&&innerHeight===h&&Math.abs(position-progress)<=(h===730?.0002:.00012);
                        }""",
                        arg=[w, h, g[0]["rootProgress"]],
                        timeout=2500,
                    )
                except Exception:
                    # Diagnostics only: the failure still stands. Shows whether the page
                    # arrives late or stays at the wrong position after the resize.
                    look = """([w,h,progress])=>{const r=document.querySelector('[data-journey]'),b=r.getBoundingClientRect();
                      return JSON.stringify({ms:Math.round(performance.now()),want:progress,got:-b.top/Math.max(1,r.offsetHeight-innerHeight),
                      size:[innerWidth,innerHeight],target:[w,h],scrollY,root:r.offsetHeight,top:b.top,pending:r.dataset.pending,
                      scene:r.dataset.visibleScene,page:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]})}"""
                    args = [w, h, g[0]["rootProgress"]]
                    print("RESIZE-DIAG", label, await page.evaluate(look, args))
                    for extra in (2500, 7500):
                        await page.wait_for_timeout(extra)
                        print("RESIZE-DIAG", label, "later", await page.evaluate(look, args))
                    raise
                await page.evaluate(
                    "new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))"
                )
                measured = await page.evaluate(GEOMETRY)
                measured["settle_ms"] = round(
                    await page.evaluate("performance.now()") - started, 1
                )
                g.append(measured)
            proof[label] = g
            passed = all(
                abs(x["rootProgress"] - g[0]["rootProgress"]) <= (0.0002 if x["viewport_height"] == 730 else 0.00012)
                and abs(x["hero_width"] - x["viewport_width"]) <= 1
                for x in g
            )
            proof[
                (
                    "viewport_resize_preserved"
                    if label == "resize"
                    else "orientation_preserved"
                )
            ] = passed
            require(passed, "Viewport position changed across " + label + " " + str(g))
        film = story["filmEditions"]["film"]["src"]
        require(
            urlsplit(await page.locator(".sj-gateway-play").get_attribute("href")).path
            == film,
            "Legacy film URL differs from current edition",
        )
        proof["legacy_full_film"] = {
            "path": film,
            "sha256": manifest[film.lstrip("/")]["sha256"],
            "range": (await binary_range(page, origin, film, 1024, manifest, public))[
                1
            ],
        }
        await page.locator(".sj-gateway-film").click()
        proof["film_entry"] = await reference(page, first, scenes, public, manifest)
        proof["range"] = await binary_range(
            page, origin, proof["film_entry"]["source"], 512, manifest, public
        )
        read_canvas = 'document.querySelector(".sj-frame-hold").toDataURL()'
        init = proof["film_entry"]["frame"]
        scroll = []
        for step, old, forward in [(180, init, True), (-80, None, False)]:
            if old is None:
                old = scroll[-1]["frame"]
            await page.evaluate('dy=>scrollBy({top:dy,behavior:"instant"})', step)
            await page.wait_for_function(
                """([prev,forward])=>{const d=document.querySelector('[data-journey]').dataset,n=Number(d.frameIndices);return d.pending==='false'&&(forward?n>prev:n<prev);}""",
                arg=[old, forward],
                timeout=12000,
            )
            frame = await reference(page, first, scenes, public, manifest)
            scroll.append(
                {
                    **frame,
                    "png_sha256": digest((await page.evaluate(read_canvas)).encode()),
                    "scrollY": await page.evaluate("scrollY"),
                }
            )
        proof["scroll_frames"] = [x["frame"] for x in scroll]
        proof["reverse_frame_reference"] = scroll[-1]
        proof["reverse_changed_picture"] = (
            scroll[0]["png_sha256"] != scroll[1]["png_sha256"]
        )
        await page.wait_for_timeout(420)
        proof["stopped_picture_unchanged"] = (
            digest((await page.evaluate(read_canvas)).encode())
            == scroll[-1]["png_sha256"]
        )
        require(
            proof["reverse_changed_picture"] and proof["stopped_picture_unchanged"],
            "Reverse/stop failed",
        )
        for hop in range(2):
            old = (await page.evaluate(STATE))["frameScenes"]
            await page.locator("[data-sj-next]").click()
            await page.wait_for_function(
                "old=>{const d=document.querySelector('[data-journey]').dataset;return d.pending==='false'&&d.frameScenes!==old&&d.requestedEpoch===d.presentedEpoch&&d.frameScenes?.indexOf(' ')===-1;}",
                arg=old,
                timeout=18000,
            )
            scene = (await page.evaluate(STATE))["frameScenes"]
            proof["hops"].append(await reference(page, scene, scenes, public, manifest))
        proof["real_desktop_wheel"] = await desktop_wheel(
            browser, "nb-NO" if locale == "nb" else "en-GB", origin, entry, first
        )
        proof["new_entry"] = {}
        # /inngang/ ble fjernet med Daniels ja 28.12.2026; testes bare hvis den finnes.
        for route, lang in [
            (r, code)
            for r, code in [("/inngang/", "nb"), ("/inngang/en/", "en")]
            if r.strip("/") + "/index.html" in manifest
        ]:
            res = await page.goto(origin + route, wait_until="domcontentloaded")
            video = page.locator("video").first
            paths = await video.evaluate(
                "v=>[v.currentSrc,v.getAttribute('src'),...Array.from(v.querySelectorAll('source'),s=>s.src)].filter(Boolean).map(x=>new URL(x,location.href).pathname)"
            )
            direct = bool(
                await page.locator("a").evaluate_all(
                    "(links,path)=>links.some(a=>new URL(a.href).pathname===path)", film
                )
            )
            require(
                res.status == 200
                and (await page.locator("html").get_attribute("lang")) == lang
                and film in paths
                and direct,
                "Native film entry mismatch " + route,
            )
            proof["new_entry"][route] = {
                "page_status": res.status,
                "lang": lang,
                "native_video_src": film,
                "direct_link": direct,
                "range": (
                    await binary_range(page, origin, film, 1024, manifest, public)
                )[1],
            }
        if first == "gate-hero":
            edition = story["filmEditions"]["film"]
            media = [
                {"id": "continuous-film", "src": film, "seconds": edition["duration"]}
            ]
            media.extend(
                {"id": item["id"], "src": item["video"], "seconds": item["duration"]}
                for item in story["scenes"]
                if item.get("enabled") and item.get("video")
            )
            sequence = (QA / "film-sequence.js").read_text().strip().removesuffix(";")
            proof["native_film_sequence"] = await page.evaluate(
                sequence, {"media": media}
            )
            if len(proof["native_film_sequence"]) != len(media):
                raise ValueError("Missing independently decoded scene")
        loader = importlib.util.spec_from_file_location(
            "editorial_regression", QA / "editorial-regression.py"
        )
        editorial = importlib.util.module_from_spec(loader)
        loader.loader.exec_module(editorial)
        proof.update(
            await editorial.measure(
                browser,
                page,
                root,
                origin,
                manifest,
                Path(os.environ["JOURNEY_VERIFIED_BASELINE"]),
            )
        )
        if homepage or "assets/front/v4/forside.mjs" in manifest:
            loader = importlib.util.spec_from_file_location(
                "homepage_regression", QA / "homepage-regression.py"
            )
            homepage_module = importlib.util.module_from_spec(loader)
            loader.loader.exec_module(homepage_module)
            proof["homepage"] = await homepage_module.measure(
                browser, engine, locale, origin, manifest, film, outdir
            )
        await asyncio.gather(*tasks)
        require(
            set(proof["loaded_files"]) == ASSETS
            and all(
                v == manifest[k]["sha256"] for k, v in proof["loaded_files"].items()
            ),
            "Loaded assets do not match candidate manifest",
        )
        require(not proof["errors"], str(proof["errors"]))
        proof["status"] = "PASS"
    except Exception as ex:
        proof["errors"].append(str(ex))
        proof["failed_at"] = traceback.format_exc()
        try:
            proof["last_state"] = await page.evaluate(STATE)
        except Exception:
            pass
    finally:
        await ctx.close()
    proof["at"] = stamp()
    write_json(outdir / f"{engine}-{locale}.json", proof)
    print(engine, locale, proof["status"], proof["errors"], flush=True)
    return proof["status"] == "PASS"


async def main(args):
    root = args.root.resolve()
    out = args.out.resolve()
    runner = web.AppRunner(make_app((root / "public").resolve()))
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    origin = "http://127.0.0.1:" + str(site._server.sockets[0].getsockname()[1])

    async def run(p, engine):
        if engine == "webkit":
            custom = os.environ.get("QA_WEBKIT")
            browser = await p.webkit.launch(executable_path=custom)
        else:
            custom = os.environ.get("QA_CHROMIUM") or which("chromium")
            browser = await p.chromium.launch(
                executable_path=custom, args=["--disable-dev-shm-usage"]
            )
        try:
            results = []
            for locale in args.locales:
                results.append(
                    await measure(
                        engine,
                        browser,
                        locale,
                        root,
                        origin,
                        out,
                        homepage=args.homepage,
                    )
                )
            return all(results)
        finally:
            await browser.close()

    try:
        async with async_playwright() as p:
            if args.sequential_engines:
                results = [await run(p, engine) for engine in args.engines]
            else:
                results = await asyncio.gather(*(run(p, e) for e in args.engines))
            ok = all(results)
        return 0 if ok else 1
    finally:
        await runner.cleanup()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument(
        "--homepage",
        action="store_true",
        help="Measure both rooms, their controls and screenshots at three widths",
    )
    parser.add_argument("--engines", nargs="+", default=["chromium", "webkit"])
    parser.add_argument("--sequential-engines", action="store_true",
                        help="Run complete engine suites successively on a shared QA machine.")
    parser.add_argument("--locales", nargs="+", default=["nb", "en"])
    raise SystemExit(asyncio.run(main(parser.parse_args())))
