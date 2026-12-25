"""Check that changing one small file does not reformat unrelated metadata."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class UpdatePublic(unittest.TestCase):
    def test_utf8_lf_and_repeatable_output(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            tools = root / "website-tools"
            site = root / "website"
            tools.mkdir()
            (site / "public").mkdir(parents=True)
            script = tools / "update-public.py"
            shutil.copyfile(Path(__file__).with_name(script.name), script)
            manifest = site / "PUBLIC-SHA256.json"
            manifest.write_bytes(b"{}\n")
            other = {
                tools / "baseline-blobs.json": b"{}\n",
                site / "release-media.json": b"{}\n",
                site / ".gitignore": "/dist/\n/public/声.mp4\n".encode(),
            }
            for path, original in other.items():
                path.write_bytes(original)
            asset = site / "public" / "språk-中文.js"
            asset.write_bytes(b"// test\n")
            expected = {asset.name: {"bytes": asset.stat().st_size,
                                     "sha256": hashlib.sha256(asset.read_bytes()).hexdigest()}}
            for _ in range(2):
                subprocess.run([sys.executable, str(script), asset.name], check=True)
                self.assertEqual(manifest.read_bytes(), (
                    json.dumps(expected, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
                ).encode())
                for path, original in other.items():
                    self.assertEqual(path.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()