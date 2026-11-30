"""Tar skjermbilde av en side i repoet via en midlertidig lokal webserver.

Bruk: python skjermbilde.py <sti fra repo-roten> <ut.png> [bredde] [hoyde] [--hel]
Eksempel: python skjermbilde.py rampenisse-utvikling/tegneark.html ark.png 1366 768 --hel
"""
import sys, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]


def start_server():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(REPO))
    handler.log_message = lambda *a: None
    server = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    sti, ut = args[0], args[1]
    bredde = int(args[2]) if len(args) > 2 else 390
    hoyde = int(args[3]) if len(args) > 3 else 780
    server = start_server()
    url = f"http://127.0.0.1:{server.server_address[1]}/{sti}"
    with sync_playwright() as p:
        b = p.chromium.launch()
        side = b.new_page(viewport={"width": bredde, "height": hoyde}, device_scale_factor=2)
        feil = []
        side.on("pageerror", lambda e: feil.append(str(e)))
        side.on("console", lambda m: feil.append(m.text) if m.type == "error" else None)
        side.goto(url)
        side.wait_for_timeout(800)
        side.screenshot(path=ut, full_page='--hel' in sys.argv)
        b.close()
    server.shutdown()
    for f in feil:
        print("FEIL I SIDEN:", f)
    print("lagret", ut)


if __name__ == "__main__":
    main()
