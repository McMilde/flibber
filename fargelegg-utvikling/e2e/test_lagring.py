"""Tester at tegningene huskes på iPaden og kan lagres som bilde. Kjør: cd fargelegg-utvikling && python -m pytest e2e -q"""
from playwright.sync_api import expect

from test_fargelegg import GRESS, RØD, TEGNING, apne, dra, klar, nesten, piksel, tegneside, trykk

DELING_FANGES = """
  window.__delt = null;
  Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
  Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async (data) => {
    const fil = data.files[0];
    const bilde = await createImageBitmap(fil);
    window.__delt = { navn: fil.name, type: fil.type, bredde: bilde.width, hoyde: bilde.height };
  } });
"""

INGEN_DELING = """
  Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: undefined });
  Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: undefined });
"""


def fyll_gresset(side):
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))


def lagre(side):
    side.evaluate("() => window.__fargelegg.lagreNa()")


def apnet(side):
    side.evaluate("() => window.__fargelegg.venteApnet()")


def test_tegning_huskes_etter_ny_innlasting(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    fyll_gresset(side)
    lagre(side)
    side.reload()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    apnet(side)
    assert nesten(piksel(side, *GRESS), RØD), piksel(side, *GRESS)


def test_forsiden_viser_fargelagt_miniatyr(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    fyll_gresset(side)
    lagre(side)
    side.locator("#hjem").click()
    side.locator("button.tema[data-tema=fotball]").click()
    side.wait_for_function(
        "(id) => document.querySelector(`button.flis[data-id=${id}] img`).src.startsWith('blob:')", arg=TEGNING)


def test_tomt_ark_slettes_fra_lageret(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    fyll_gresset(side)
    lagre(side)
    side.locator("#tom").hover()
    side.mouse.down()
    side.wait_for_timeout(900)
    side.mouse.up()
    lagre(side)
    side.goto(base_url)
    side.reload()
    side.locator("button.tema[data-tema=fotball]").click()
    src = side.locator(f"button.flis[data-id={TEGNING}] img").get_attribute("src")
    assert src.endswith(f"tegninger/{TEGNING}.svg"), src


def test_strek_lagres_nar_appen_legges_bort(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("[data-verktoy=tusj]").click()
    dra(side, (300, 300), (700, 300))
    side.evaluate("""() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      return window.__fargelegg.venteLagret();
    }""")
    side.reload()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    apnet(side)
    assert piksel(side, 500, 300)[3] == 255


def test_appen_virker_uten_lagring(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING,
                init_script="Object.defineProperty(window, 'indexedDB', { configurable: true, value: undefined });")
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    fyll_gresset(side)
    lagre(side)
    assert piksel(side, *GRESS) == RØD
    side.locator("#hjem").click()
    expect(side.locator("#forside")).to_be_visible()


def test_lagre_som_bilde_deler_png(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING, init_script=DELING_FANGES)
    klar(side)
    fyll_gresset(side)
    side.locator("#lagre-bilde").click()
    side.wait_for_function("() => window.__delt")
    assert side.evaluate("() => window.__delt") == {
        "navn": f"fargelegg-{TEGNING}.png", "type": "image/png", "bredde": 1600, "hoyde": 1200}
    expect(side.locator("#lagre-bilde")).to_have_class("knapp rund lagret")


def test_lagre_som_bilde_laster_ned_uten_deling(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING, init_script=INGEN_DELING)
    klar(side)
    with side.expect_download() as nedlasting:
        side.locator("#lagre-bilde").click()
    assert nedlasting.value.suggested_filename == f"fargelegg-{TEGNING}.png"
