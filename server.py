"""Local preview only. No uploads, no directory listing, no credentials served."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

HOST = '127.0.0.1'
ROOT = Path(__file__).resolve().parent
PUBLIC = {'/', '/index.html', '/app.js', '/local-preview.mjs', '/firebase-public.mjs', '/demo-update.mjs', '/styles.css', '/core.mjs', '/data.mjs', '/private-trip.mjs', '/sw.js', '/manifest.webmanifest', '/icon.svg', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png'}

def is_public(path):
    path = unquote(urlsplit(path).path)
    return path in PUBLIC or (path.startswith('/icons/') and '..' not in path and Path(path).suffix.lower() in {'.png', '.svg'})

def is_synthetic(path):
    return urlsplit(path).path in {'/login-test.html', '/qa/qa-trip.mjs', '/qa/browser-regression.html', '/index.html'}

class Handler(SimpleHTTPRequestHandler):
    allowed = staticmethod(is_public)
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.webmanifest': 'application/manifest+json'}
    
    def do_GET(self):
        # Auto-redirect root to index.html
        if self.path == '/':
            self.send_response(301)
            self.send_header('Location', '/index.html')
            self.end_headers()
            return
        if not self.allowed(self.path):
            self.send_error(404)
            return
        super().do_GET()

    def do_HEAD(self):
        # Auto-redirect root to index.html
        if self.path == '/':
            self.send_response(301)
            self.send_header('Location', '/index.html')
            self.end_headers()
            return
        if not self.allowed(self.path):
            self.send_error(404)
            return
        super().do_HEAD()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=()')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

class SyntheticHandler(Handler):
    allowed = staticmethod(is_synthetic)

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int)
    parser.add_argument('--synthetic-only', action='store_true')
    args=parser.parse_args()
    port = args.port if args.port is not None else (8766 if args.synthetic_only else 8765)
    handler = SyntheticHandler if args.synthetic_only else Handler
    print(f'Family Trip local preview: http://{HOST}:{port}', flush=True)
    with ThreadingHTTPServer((HOST,port),partial(handler,directory=str(ROOT))) as server:
        server.serve_forever()
