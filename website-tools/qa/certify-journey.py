#!/usr/bin/env python3
"""Commit only independently verified browser receipts, scoped to the journey routes."""
import argparse
import hashlib
import json
from pathlib import Path
from shutil import copy2
import subprocess
import tempfile


def sha(data):
    return hashlib.sha256(data).hexdigest()


def verify(root, proofdir, write, homepage=False):
    manifest_file = root / "PUBLIC-SHA256.json"
    manifest_bytes = manifest_file.read_bytes()
    digest = sha(manifest_bytes)
    manifest = json.loads(manifest_bytes)
    actual = {
        x.relative_to(root / "public").as_posix()
        for x in (root / "public").rglob("*")
        if x.is_file()
    }
    if actual != set(manifest):
        raise ValueError("Staging tree differs from manifest")
    for name, meta in manifest.items():
        content = (root / "public" / name).read_bytes()
        if len(content) != meta["bytes"] or sha(content) != meta["sha256"]:
            raise ValueError("Stale public manifest: " + name)
    previous = json.loads((root / "RELEASE-ACCEPTANCE.json").read_text())
    original_measurements = {r["id"]: r for r in previous["requirements"]}
    current_id = "BERGEN-WRITERS-20261216"
    scope = {
        "G054",
        "G056",
        "G057",
        "ENTRY-FILM",
        "LEGACY-FILM-ROUTES",
        "DAGBOK-20261203",
        "DAGBOK-20261203-STATUS",
    }
    if scope != (
        set(original_measurements)
        - {current_id, "SPLIT-HOMEPAGE", "FILM-MASTER-AND-CHAPTERS"}
    ):
        raise ValueError("Traceable original requirements missing")
    acceptance = {
        "schema": 1,
        "status": "PASS",
        "manifest_sha256": digest,
        "blockers": [],
        "physical_iPhone_verified": False,
        "proofs": [],
        "requirements": [r for r in previous["requirements"] if r["id"] in scope],
        "known_limitations": [
            "Ekte Chromium og WebKit på Linux, mobilberøring og visningsflate er emulert. Fysisk iPhone er ikke testet.",
            "Kontrollen av de publiserte dagbokfilene verifiserer regresjon mot opprinnelig godkjente bytes. Individuelle utsendinger, juridiske tjenester og statistikkmottak inngår ikke.",
        ],
    }
    if digest != "1d86c07bc59bfdb7e6061e19c2f953a55cfd3a975e4b8a2a21d1b43fc1cc3232":
        acceptance["requirements"].append(
            {
                "id": current_id,
                "source": "Prosjekteiers bekreftelse 16. desember 2026",
                "change": "Innsattnumrene 260146 og 250418 er tilknyttet Bergen fengsel. Tekster med det eldre nummerformatet er kontrollert etter den uttrykkelige rettingen.",
                "checks": [
                    "approved_writer_number_correction",
                    "bergen_writer_assignments",
                    "source_hashes",
                ],
            }
        )
        for req in acceptance["requirements"]:
            if req["id"] == "DAGBOK-20261203-STATUS":
                req["change"] = (
                    "Den godkjente mottakerstatusen og dagbokteksten er verifisert mot de opprinnelige kildene med den autoriserte rettingen av innsattnummeret."
                )
    story = json.loads((root / "public/assets/journey/manifest.json").read_bytes())
    if (
        next(
            (
                scene["id"]
                for scene in story["scenes"]
                if scene.get("video") and scene.get("enabled")
            ),
            None,
        )
        == "gate-hero"
    ):
        acceptance["requirements"].append(
            {
                "id": "FILM-MASTER-AND-CHAPTERS",
                "source": "Den oppdaterte filmreisen, desember 2026",
                "change": "Begge nettlesermotorer dekoder den sammenhengende filmen og samtlige aktiverte skrollklipp.",
                "checks": ["native_film_sequence", "film_entry", "hops", "new_entry"],
            }
        )
    if homepage:
        acceptance["requirements"].append(
            {
                "id": "SPLIT-HOMEPAGE",
                "source": "Skisse for forsiden og oppdatering 16. desember 2026",
                "change": "To rom, diamant, arkiv og kunstverk er kontrollert på mobil og skrivebord på begge språk.",
                "checks": ["homepage"],
            }
        )
    with tempfile.TemporaryDirectory() as temp:
        staging = Path(temp)
        (staging / "release-evidence").mkdir()
        (staging / "PUBLIC-SHA256.json").write_bytes(manifest_bytes)
        for engine in ("chromium", "webkit"):
            for lang, route in [("nb", "/filmreisen/"), ("en", "/en/filmreisen/")]:
                name = f"{engine}-{lang}.json"
                path = "release-evidence/" + name
                raw = (proofdir / name).read_bytes()
                proof = json.loads(raw)
                if (
                    proof["engine"] != engine
                    or proof["entry"] != route
                    or proof["manifest_sha256"] != digest
                ):
                    raise ValueError("Wrong receipt " + name)
                if homepage:
                    home = proof.get("homepage", {})
                    if set(home) != {"320", "390", "1440"}:
                        raise ValueError("Missing responsive homepage coverage " + name)
                    for width, sample in home.items():
                        screenshot = f"home-{engine}-{lang}-{width}.jpg"
                        if (
                            sample["screenshot"] != screenshot
                            or sha((proofdir / screenshot).read_bytes())
                            != sample["screenshot_sha256"]
                        ):
                            raise ValueError(
                                "Missing or altered screenshot " + screenshot
                            )
                        if width in {"320", "390"}:
                            gallery_file = f"gallery-{engine}-{lang}-{width}.jpg"
                            if sample.get("gallery_screenshot") != gallery_file or (
                                sha((proofdir / gallery_file).read_bytes())
                                != sample.get("gallery_screenshot_sha256")
                            ):
                                raise ValueError("Missing or altered gallery screenshot " + gallery_file)
                keys = {k for r in acceptance["requirements"] for k in r["checks"]}
                if not keys.issubset(proof):
                    raise ValueError("Missing checks " + str(keys - set(proof)))
                if (
                    not proof["orientation_preserved"]
                    or not proof["real_desktop_wheel"]["hold_same_png"]
                ):
                    raise ValueError("Orientation or wheel failed")
                acceptance["proofs"].append({"file": path, "sha256": sha(raw)})
                (staging / path).write_bytes(raw)
        (staging / "RELEASE-ACCEPTANCE.json").write_text(
            json.dumps(acceptance, ensure_ascii=False, indent=2) + "\n"
        )
        subprocess.run(
            [
                "node",
                "--input-type=module",
                "-e",
                "const gate=await import(process.argv[1]);await gate.assertReleaseAcceptance(process.argv[2])",
                (root / "release-acceptance.mjs").as_uri(),
                str(staging),
            ],
            check=True,
        )
        if write:
            for rec in acceptance["proofs"]:
                destination = root / rec["file"]
                tmp = destination.with_suffix(".new")
                copy2(staging / rec["file"], tmp)
                tmp.replace(destination)
            destination = root / "RELEASE-ACCEPTANCE.json"
            tmp = destination.with_suffix(".new")
            copy2(staging / destination.name, tmp)
            tmp.replace(destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--proofdir", type=Path, required=True)
    parser.add_argument("--write", action="store_true")
    parser.add_argument(
        "--homepage",
        action="store_true",
        help="Require and verify the responsive homepage evidence.",
    )
    a = parser.parse_args()
    verify(a.root.resolve(), a.proofdir.resolve(), a.write, a.homepage)
