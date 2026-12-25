"""Index explicitly selected public assets and split large media for Vercel."""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "website"
PUBLIC = SITE / "public"
CHUNK_BYTES = 6 * 1024 * 1024


def read(path):
    return json.loads(path.read_bytes())


def save(path, data):
    path.write_text(json.dumps(data, sort_keys=True, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def ignored(name):
    return "/" + "".join(("\\" + c) if c in "!#[]*? " else c for c in name)


def chunk_file(asset):
    parts = []
    with asset.open("rb") as handle:
        while chunk := handle.read(CHUNK_BYTES):
            digest = hashlib.sha256(chunk).hexdigest()
            target = SITE / "release-media-parts" / digest
            if target.exists():
                if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
                    raise ValueError(f"Conflicting media chunk {digest}")
            else:
                target.write_bytes(chunk)
            parts.append(digest)
    return parts


def main(filenames):
    if not filenames:
        raise SystemExit("Pass paths relative to website/public")
    manifest = read(SITE / "PUBLIC-SHA256.json")
    recipes = read(SITE / "release-media.json")
    baseline = read(ROOT / "website-tools/baseline-blobs.json")
    ignore = (SITE / ".gitignore").read_text(encoding="utf-8").splitlines()
    for name in filenames:
        path = PUBLIC / name
        if path.resolve() != path or PUBLIC not in path.parents or not path.is_file():
            raise ValueError(f"Not a public source file: {name}")
        source_name = "public/" + name
        with path.open("rb") as f:
            digest = hashlib.file_digest(f, "sha256").hexdigest()
        size = path.stat().st_size
        if manifest.get(name) == {"sha256": digest, "bytes": size}:
            continue
        manifest[name] = {"sha256": digest, "bytes": size}
        if source_name in baseline:
            del baseline[source_name]
            ignore = [entry for entry in ignore if entry != ignored(source_name)]
        if size > CHUNK_BYTES or name in recipes:
            recipes[name] = chunk_file(path)
            if ignored(source_name) not in ignore:
                ignore.append(ignored(source_name))
    save(SITE / "PUBLIC-SHA256.json", manifest)
    save(SITE / "release-media.json", recipes)
    save(ROOT / "website-tools/baseline-blobs.json", baseline)
    (SITE / ".gitignore").write_text("\n".join(ignore) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main(sys.argv[1:])
