"""Tar skjermbilde av en side i repoet via en midlertidig lokal webserver.

Bruk: python skjermbilde.py <sti fra repo-roten> <ut.png> [bredde] [hoyde] [--hel] [--klar]
--klar venter til siden har satt body[data-klar=ja] (f.eks. kontaktark.html).
Eksempel: python verktoy/skjermbilde.py "fargelegg-utvikling/verktoy/kontaktark.html?tema=fotball" ark.png 830 900 --hel --klar
"""
import sys, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json',
                      '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}

    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(Handler, directory=str(REPO))
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    sti, ut = args[0], args[1]
    bredde = int(args[2]) if len(args) > 2 else 1180
    hoyde = int(args[3]) if len(args) > 3 else 820
    server = start_server()
    url = f"http://127.0.0.1:{server.server_address[1]}/{sti}"
    with sync_playwright() as p:
        b = p.chromium.launch()
        side = b.new_page(viewport={"width": bredde, "height": hoyde}, device_scale_factor=1)
        feil = []
        side.on("pageerror", lambda e: feil.append(str(e)))
        side.on("console", lambda m: feil.append(m.text) if m.type == "error" else None)
        side.goto(url)
        if '--klar' in sys.argv:
            side.wait_for_selector("body[data-klar=ja]", timeout=120000)
        else:
            side.wait_for_timeout(800)
        side.screenshot(path=ut, full_page='--hel' in sys.argv)
        b.close()
    server.shutdown()
    for f in feil:
        print("FEIL I SIDEN:", f)


if __name__ == "__main__":
    main()
