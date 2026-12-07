"""Tar bilder av feiringen til en tegning på bestemte tidspunkter og setter dem sammen til ett ark.

Bruk: python verktoy/animasjonsbilder.py <id> [--tider 0,300,600,...] [--ut fil.png] [--rute 400] [--kol 4]
Tegningen fargelegges først: hvert prøvepunkt får en farge med fyllbøtta (slik et barn kunne gjort det).
Tidene er millisekunder etter trykket på stjerneknappen.
"""
import argparse
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from skjermbilde import start_server  # noqa: E402

PROVE = json.loads((Path(__file__).resolve().parents[1] / "provepunkter.json").read_text("utf-8"))
def main():
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--tider", default="0,150,300,450,600,800,1000,1200,1500,1800,2100,2400")
    a.add_argument("--ut", default=None)
    a.add_argument("--rute", type=int, default=400)
    a.add_argument("--kol", type=int, default=4)
    arg = a.parse_args()
    tider = [int(t) for t in arg.tider.split(",")]
    ut = arg.ut or f"animasjon-{arg.id}.png"

    server = start_server()
    url = f"http://127.0.0.1:{server.server_address[1]}/fargelegg/#{arg.id}"
    bilder = []
    feil = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        side = b.new_page(viewport={"width": 1180, "height": 820}, device_scale_factor=1)
        side.on("pageerror", lambda e: feil.append(str(e)))
        side.goto(url)
        side.wait_for_selector("#tegneskjerm:not([hidden])")
        side.evaluate("() => window.__fargelegg.venteRegioner()")
        side.locator("[data-verktoy=fyll]").click()
        stifter = side.locator("#stifter button")
        for i, (x, y) in enumerate(PROVE.get(arg.id, [])):
            stifter.nth((i * 4 + 1) % stifter.count()).click()
            side.evaluate("""([x, y]) => {
              const p = window.__fargelegg.tilSkjerm(x * 2, y * 2);
              for (const type of ['pointerdown', 'pointerup']) {
                document.getElementById('ark').dispatchEvent(new PointerEvent(type, {
                  pointerId: 1, clientX: p.x, clientY: p.y, pointerType: 'touch', isPrimary: true,
                  bubbles: true, cancelable: true, buttons: type === 'pointerup' ? 0 : 1,
                }));
              }
            }""", [x, y])
        side.wait_for_timeout(200)
        side.locator("#ferdig").click()
        side.wait_for_selector("#feiring")
        side.wait_for_timeout(400)  # delene bygges
        side.evaluate("() => document.getAnimations().forEach((a) => a.pause())")
        ark = side.locator("#ark")
        for t in tider:
            side.evaluate("(t) => document.getAnimations().forEach((a) => { a.currentTime = t; })", t)
            side.wait_for_timeout(30)
            bilder.append((t, Image.open(io.BytesIO(ark.screenshot()))))
        b.close()
    server.shutdown()

    bredde, hoyde = arg.rute, arg.rute * 3 // 4
    kol = arg.kol
    rad = (len(bilder) + kol - 1) // kol
    ark_ = Image.new("RGB", (kol * (bredde + 8) + 8, rad * (hoyde + 26) + 8), "#1D2B64")
    tegn = ImageDraw.Draw(ark_)
    for i, (t, bilde) in enumerate(bilder):
        x = 8 + (i % kol) * (bredde + 8)
        y = 8 + (i // kol) * (hoyde + 26)
        ark_.paste(bilde.convert("RGB").resize((bredde, hoyde)), (x, y + 18))
        tegn.text((x, y + 2), f"{t} ms", fill="#FFFFFF")
    ark_.save(ut)
    print(ut)
    for f in feil:
        print("FEIL I SIDEN:", f)


if __name__ == "__main__":
    main()
