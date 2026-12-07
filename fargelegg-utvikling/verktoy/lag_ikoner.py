"""Lager app-ikonene (PNG) fra fargelegg/ikon/ikon.svg.

Bruk: cd fargelegg-utvikling && python verktoy/lag_ikoner.py
"""
from playwright.sync_api import sync_playwright
from skjermbilde import start_server, REPO

IKON = REPO / "fargelegg" / "ikon"
BAKGRUNN = "#1D2B64"


def ikon_side(url_svg, storrelse, andel):
    return f"""<html><body style="margin:0;width:{storrelse}px;height:{storrelse}px;background:{BAKGRUNN};
      display:grid;place-items:center;overflow:hidden">
      <img src="{url_svg}" style="width:{andel*100}%;height:{andel*100}%;display:block"></body></html>"""


def main():
    server = start_server()
    base = f"http://127.0.0.1:{server.server_address[1]}/"
    svg = base + "fargelegg/ikon/ikon.svg"
    with sync_playwright() as p:
        b = p.chromium.launch()
        for navn, storrelse, andel in [("ikon-192.png", 192, 0.92), ("ikon-512.png", 512, 0.92),
                                       ("apple-touch-icon.png", 180, 0.92), ("ikon-maskable-512.png", 512, 0.72)]:
            side = b.new_page(viewport={"width": storrelse, "height": storrelse})
            side.goto(base + "fargelegg/ikon/")  # mappeoversikt (HTML) på samme opphav, så bildet kan lastes
            side.set_content(ikon_side(svg, storrelse, andel))
            side.wait_for_function("document.images[0].complete && document.images[0].naturalWidth > 0")
            side.screenshot(path=str(IKON / navn))
            side.close()
            print("lagret", navn)
        b.close()
    server.shutdown()


if __name__ == "__main__":
    main()
