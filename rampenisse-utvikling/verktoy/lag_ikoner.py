"""Lager app-ikonene (PNG) og delingsbildet fra ikon.svg og del-bilde.html.

Bruk: cd rampenisse-utvikling && python verktoy/lag_ikoner.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from skjermbilde import start_server, REPO

IKON = REPO / "rampenisse" / "ikon"
BAKGRUNN = "#17392B"


def ikon_side(url_svg, storrelse, andel=1.0):
    return f"""<html><body style="margin:0;width:{storrelse}px;height:{storrelse}px;background:{BAKGRUNN};
      display:grid;place-items:center;overflow:hidden">
      <img src="{url_svg}" style="width:{andel*100}%;height:{andel*100}%;display:block"></body></html>"""


def main():
    server = start_server()
    base = f"http://127.0.0.1:{server.server_address[1]}/"
    svg = base + "rampenisse/ikon/ikon.svg"
    with sync_playwright() as p:
        b = p.chromium.launch()
        for navn, storrelse, andel in [("ikon-192.png", 192, 1.0), ("ikon-512.png", 512, 1.0),
                                       ("apple-touch-icon.png", 180, 1.0), ("ikon-maskable-512.png", 512, 0.78)]:
            side = b.new_page(viewport={"width": storrelse, "height": storrelse})
            side.goto(base + "rampenisse/")  # samme opphav, så bildet kan lastes
            side.set_content(ikon_side(svg, storrelse, andel))
            side.wait_for_function("document.images[0].complete && document.images[0].naturalWidth > 0")
            side.screenshot(path=str(IKON / navn))
            side.close()
            print("lagret", navn)
        side = b.new_page(viewport={"width": 1200, "height": 630})
        side.goto(base + "rampenisse-utvikling/verktoy/del-bilde.html")
        side.wait_for_selector("body[data-klar=ja]")
        side.screenshot(path=str(IKON / "del-bilde.png"))
        print("lagret del-bilde.png")
        b.close()
    server.shutdown()


if __name__ == "__main__":
    main()
