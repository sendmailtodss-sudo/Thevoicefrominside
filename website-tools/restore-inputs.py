"""Complete a source checkout using only verified public files."""
import hashlib
import json
import os
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "website"
PUBLIC = SITE / "public"
ORIGIN = "https://thevoicefrominside.dev/"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def verify(stream, entry, name, output=None):
    digest = hashlib.sha256()
    size = 0
    while block := stream.read(1024 * 1024):
        size += len(block)
        if size > entry["bytes"]:
            raise ValueError(f"Oversized file: {name}")
        digest.update(block)
        if output is not None:
            output.write(block)
    if size != entry["bytes"] or digest.hexdigest() != entry["sha256"]:
        raise ValueError(f"Integrity mismatch: {name}")


def destination(item):
    name, entry = item
    target = PUBLIC / name
    if (any(p in ("", ".", "..") for p in name.split("/"))
            or "\\" in name or ":" in name or PUBLIC not in target.parents
            or target.resolve() != target):
        raise ValueError(f"Invalid public path: {name}")
    return target


def restore(item):
    name, entry = item
    target = destination(item)
    if target.exists():
        with target.open("rb") as source:
            verify(source, entry, name)
        return 0
    url = ORIGIN + urllib.parse.quote(name, safe="/")
    opener = urllib.request.build_opener(NoRedirect())
    for attempt in range(4):
        try:
            with opener.open(url, timeout=120) as source:
                if source.status != 200:
                    raise ValueError(f"HTTP {source.status}: {name}")
                with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
                    path = Path(tmp.name)
                    try:
                        verify(source, entry, name, tmp)
                        tmp.close()
                        os.link(path, target)  # Never overwrite a concurrent edit.
                    finally:
                        tmp.close()
                        path.unlink(missing_ok=True)
            return 1
        except urllib.error.HTTPError as error:
            if error.code not in (429, 500, 502, 503, 504) or attempt == 3:
                raise RuntimeError(f"HTTP {error.code}: {name}") from error
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == 3:
                raise
        time.sleep(2 ** attempt)


if __name__ == "__main__":
    manifest = json.loads((SITE / "PUBLIC-SHA256.json").read_bytes())
    # Create directories serially. On Windows, a concurrent mkdir can change
    # the result of resolve() while validating a missing path.
    for item in manifest.items():
        destination(item).parent.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        count = sum(pool.map(restore, manifest.items()))
    print(f"Downloaded {count} files. Verified {len(manifest)} public files.")
