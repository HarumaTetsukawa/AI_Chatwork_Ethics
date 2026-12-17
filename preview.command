#!/usr/bin/env python3
"""Local, read-only preview of the participant experience."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import json
import os
import sys
import webbrowser

os.chdir(Path(__file__).resolve().parent)


def sync_script():
    config = json.loads(Path('public/script.json').read_text(encoding='utf-8'))
    data = json.dumps(config, ensure_ascii=False, indent=2)
    output = Path('public/script.local.js')
    content = '// Generated from public/script.json by preview.command\nwindow.localScript = ' + data + ';\n'
    if not output.exists() or output.read_text(encoding='utf-8') != content:
        output.write_text(content, encoding='utf-8')


sync_script()
if sys.argv[1:] == ['--sync']:
    raise SystemExit


class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path
        if path == '/public/script.json':
            try:
                sync_script()
            except ValueError:
                pass  # Serve the original JSON so the page reports the parse error.
        if path == '/':
            self.path = '/index.html'
        elif path != '/index.html' and not path.startswith('/public/'):
            return self.send_error(404)
        elif path.startswith('/public/'):
            asset = Path(self.translate_path(self.path)).resolve()
            if asset.parent != Path('public').resolve() or not asset.is_file() or asset.name.startswith('.'):
                return self.send_error(404)
        return super().send_head()


with ThreadingHTTPServer(('127.0.0.1', 0), Preview) as server:
    url = f'http://127.0.0.1:{server.server_port}/?preview'
    print(f'台本プレビュー {url}\n終了するには Control + C を押してください。', flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
