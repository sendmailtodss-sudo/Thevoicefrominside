"""Restore the binary inputs for this private source checkout from pinned Vercel blobs."""
import base64
import hashlib
import json
import os
import re
import tempfile
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent / 'website'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def restore(entry):
    relative, digest = entry
    target = SITE / relative
    if target.resolve() != target or SITE not in target.parents or not re.fullmatch('[0-9a-f]{40}', digest):
        raise ValueError(f'Invalid source entry {relative}')
    if target.exists():
        if hashlib.sha1(target.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Conflicting source at {relative}')
        return
    resource = f"https://api.vercel.com/v7/deployments/{receipt['id']}/files/{digest}?teamId={receipt['teamId']}"
    request = urllib.request.Request(resource, headers={'Authorization': 'Bearer ' + os.environ['VERCEL_TOKEN']})
    opener = urllib.request.build_opener(NoRedirect())
    for attempt in range(5):
        try:
            with opener.open(request, timeout=60) as response:
                data = base64.b64decode(json.load(response)['data'], validate=True)
            break
        except urllib.error.HTTPError as exc:
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 4:
                raise
            time.sleep(2 ** attempt)
    if hashlib.sha1(data).hexdigest() != digest:
        raise ValueError(f'Integrity mismatch for {relative}')
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
        temp = Path(tmp.name)
        try:
            tmp.write(data)
            tmp.flush()
            os.link(temp, target)
        finally:
            temp.unlink(missing_ok=True)


if __name__ == '__main__':
    receipt = json.loads((HERE / 'vercel-baseline.json').read_bytes())
    blobs = json.loads((HERE / 'baseline-blobs.json').read_bytes())
    with ThreadPoolExecutor(max_workers=8) as workers:
        for _ in workers.map(restore, blobs.items()):
            pass
    print(f'Verified {len(blobs)} immutable Vercel inputs')
