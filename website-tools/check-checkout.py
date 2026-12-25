"""Check private source and media mappings without credentials or a network request."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
manifest = json.loads((SITE / "PUBLIC-SHA256.json").read_text())
recipes = json.loads((SITE / "release-media.json").read_text())
remote = json.loads((ROOT / "website-tools/baseline-blobs.json").read_text())
present = set()
for path in (SITE / "public").rglob("*"):
    if not path.is_file():
        continue
    name = path.relative_to(SITE / "public").as_posix()
    if name not in manifest:
        raise SystemExit(f"Unlisted public file: {name}")
    entry = manifest[name]
    with path.open("rb") as stream:
        actual = hashlib.file_digest(stream, "sha256").hexdigest()
    if path.stat().st_size != entry["bytes"] or actual != entry["sha256"]:
        raise SystemExit(f"Public integrity mismatch: {name}")
    present.add(name)

for name in set(manifest) - present:
    # Released tracks are restored from production and verified by restore-inputs.py.
    if name in {"audio/thenorway/the-beach.mp3", "audio/thenorway/rico.mp3", "audio/thenorway/time-travel-beats.mp3"}:
        continue
    if name not in recipes and "public/" + name not in remote:
        raise SystemExit(f"No source for {name}")
for name, parts in recipes.items():
    if name not in manifest or not parts:
        raise SystemExit(f"Invalid media recipe for {name}")
    for digest in parts:
        if len(digest) != 64 or any(c not in "0123456789abcdef" for c in digest):
            raise SystemExit(f"Invalid media part for {name}")
        path = SITE / "release-media-parts" / digest
        if not path.exists():
            if path.relative_to(SITE).as_posix() not in remote:
                raise SystemExit(f"Missing media part {digest}")
        elif hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise SystemExit(f"Media part integrity mismatch: {digest}")
print(f"Verified source mappings for {len(manifest)} public files")
