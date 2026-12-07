"""Felles oppsett for nettlesertestene til Fargelegg: lokal webserver over repo-roten og en Chromium-nettleser."""
import functools
import http.server
import socketserver
import threading
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]


class StilleHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json',
                      '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}

    def log_message(self, *args):
        pass


class StilleServer(socketserver.ThreadingTCPServer):
    def handle_error(self, request, client_address):
        pass  # nettleseren lukker ofte forbindelser midt i en nedlasting når en test er ferdig


@pytest.fixture(scope="session")
def base_url():
    handler = functools.partial(StilleHandler, directory=str(REPO))
    server = StilleServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_address[1]}/fargelegg/"
    server.shutdown()


@pytest.fixture(scope="session")
def nettleser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def ny_side(nettleser):
    """Lager en ny side i en ny, tom kontekst. Samler sidefeil og feiler testen hvis det finnes noen."""
    kontekster = []
    feil = []

    def lag(bredde=390, hoyde=780, init_script=None, **kontekst_valg):
        ctx = nettleser.new_context(viewport={"width": bredde, "height": hoyde}, **kontekst_valg)
        kontekster.append(ctx)
        if init_script:
            ctx.add_init_script(init_script)
        side = ctx.new_page()
        side.on("pageerror", lambda e: feil.append(str(e)))
        return side

    yield lag
    for ctx in kontekster:
        ctx.close()
    assert not feil, f"Feil i siden: {feil}"
