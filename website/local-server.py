"""Lokal forhåndsvisning med innsending. Bare for denne PC-en (127.0.0.1); publiseres ikke.
Innsendinger lagres i mappen gitt som andre argument. Bruk: python local-server.py 8765 <mappe>"""
import base64, datetime, functools, http.server, json, pathlib, secrets, sys

PORT, INBOX = int(sys.argv[1]), pathlib.Path(sys.argv[2])
PUBLIC = pathlib.Path(__file__).parent / 'public'

def ext(b):
    if b[:3] == b'\xff\xd8\xff': return '.jpg'
    if b[:8] == b'\x89PNG\r\n\x1a\n': return '.png'
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return '.webp'
    if b[:4] == b'RIFF' and b[8:12] == b'WAVE': return '.wav'
    if b[:5] == b'%PDF-': return '.pdf'
    if b[:3] == b'ID3' or b[:2] in (b'\xff\xfb', b'\xff\xf3'): return '.mp3'
    if b[4:8] == b'ftyp': return '.m4a'

class Handler(http.server.SimpleHTTPRequestHandler):
    def reply(self, code, data):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == '/api/innsending': return self.reply(200, {'open': True})
        super().do_GET()

    def do_POST(self):
        here = {f'http://127.0.0.1:{PORT}', f'http://localhost:{PORT}'}
        if self.path != '/api/innsending': return self.reply(404, {'error': 'ukjent'})
        if self.headers.get('Origin') not in here or self.headers.get('Content-Type') != 'application/json':
            return self.reply(403, {'error': 'opphav'})
        try:
            size = int(self.headers['Content-Length'])
            if not 0 < size <= 36_000_000: return self.reply(413, {'error': 'for_stor'})
            d = json.loads(self.rfile.read(size))
            post = {k: str(d.get(k, ''))[:n] for k, n in
                    (('type', 10), ('nummer', 20), ('fengsel', 80), ('tittel', 120), ('tekst', 40000), ('svar', 200))}
            files = [base64.b64decode(f['data'], validate=True) for f in d.get('filer', [])[:10]]
        except Exception:
            return self.reply(400, {'error': 'ugyldig'})
        if d.get('samtykke') is not True or not post['tittel'].strip() or not (post['tekst'].strip() or files):
            return self.reply(400, {'error': 'mangler'})
        kinds = [ext(b) for b in files]
        if None in kinds or any(len(b) > 8 * 1024 * 1024 for b in files): return self.reply(400, {'error': 'filtype'})
        now = datetime.datetime.now()
        ref = f'{now:%Y%m%d}-{secrets.token_hex(3).upper()}'
        folder = INBOX / ref
        folder.mkdir(parents=True)
        for i, (b, k) in enumerate(zip(files, kinds), 1): (folder / f'vedlegg-{i:02}{k}').write_bytes(b)
        post.update(kvittering=ref, mottatt=now.isoformat(timespec='seconds'), vedlegg=len(files))
        (folder / 'innsending.json').write_text(json.dumps(post, ensure_ascii=False, indent=2), encoding='utf-8')
        self.reply(201, {'kvittering': ref})

http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Handler, directory=str(PUBLIC))).serve_forever()
