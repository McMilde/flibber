"""Nettlesertester for Fargelegg. Kjør: cd fargelegg-utvikling && python -m pytest e2e -q"""
import pytest
from playwright.sync_api import expect

SKJERMER = [(1180, 820), (820, 1180), (1024, 768), (768, 1024), (1366, 768)]
TEGNING = "fotball-spiss"


def apne(ny_side, base_url, hash="", bredde=1180, hoyde=820, **valg):
    side = ny_side(bredde, hoyde, **valg)
    side.goto(base_url + hash)
    return side


def antall_i_tema(side, tema):
    return side.evaluate(
        "async (tema) => (await import('./katalog.js')).TEGNINGER.filter((t) => t.tema === tema).length", tema)


# ---------- forsiden ----------

def test_forside_viser_13_temaknapper_og_flisene_til_valgt_tema(ny_side, base_url):
    side = apne(ny_side, base_url)
    expect(side.locator("#forside")).to_be_visible()
    expect(side.locator("button.tema")).to_have_count(13)
    side.locator("button.tema[data-tema=fotball]").click()
    expect(side.locator("button.tema[data-tema=fotball]")).to_have_attribute("aria-pressed", "true")
    expect(side.locator("#forside button.flis")).to_have_count(antall_i_tema(side, "fotball"))
    side.locator("button.tema[data-tema=tegn-selv]").click()
    expect(side.locator("button.flis[data-id=blank]")).to_be_visible()


@pytest.mark.parametrize("bredde,hoyde", SKJERMER)
def test_temaknappene_star_i_to_rader_7_og_6(ny_side, base_url, bredde, hoyde):
    side = apne(ny_side, base_url, "", bredde, hoyde)
    expect(side.locator(".tema")).to_have_count(13)
    topper = side.eval_on_selector_all(".tema", "els => els.map((e) => e.offsetTop)")
    assert len(set(topper[:7])) == 1 and len(set(topper[7:])) == 1, topper
    assert topper[7] > topper[0], topper


def test_valgt_tema_huskes(ny_side, base_url):
    side = apne(ny_side, base_url)
    side.locator("button.tema[data-tema=tegn-selv]").click()
    side.reload()
    expect(side.locator("button.tema[data-tema=tegn-selv]")).to_have_attribute("aria-pressed", "true")


def test_trykk_pa_flis_apner_tegneskjerm_og_setter_hash(ny_side, base_url):
    side = apne(ny_side, base_url)
    side.locator("button.tema[data-tema=fotball]").click()
    side.locator(f"button.flis[data-id={TEGNING}]").click()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    expect(side.locator("#forside")).to_be_hidden()
    assert side.evaluate("location.hash") == "#" + TEGNING
    assert side.locator("img#strek").get_attribute("src").endswith(f"tegninger/{TEGNING}.svg")


def test_lenke_med_id_apner_tegningen_direkte(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    expect(side.locator("#tegneskjerm")).to_be_visible()


def test_ukjent_id_viser_forsiden(ny_side, base_url):
    side = apne(ny_side, base_url, "#finnes-ikke")
    expect(side.locator("#forside")).to_be_visible()
    expect(side.locator("#tegneskjerm")).to_be_hidden()


def test_hjem_knappen_viser_forsiden(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    side.locator("#hjem").click()
    expect(side.locator("#forside")).to_be_visible()
    expect(side.locator("#tegneskjerm")).to_be_hidden()
    assert side.evaluate("location.hash") in ("", "#")


# ---------- tegneskjermen ----------

def test_verktoy_storrelse_og_farge_kan_velges(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    expect(side.locator("[data-verktoy=pensel]")).to_have_attribute("aria-pressed", "true")
    side.locator("[data-verktoy=fyll]").click()
    expect(side.locator("[data-verktoy=fyll]")).to_have_attribute("aria-pressed", "true")
    expect(side.locator("[data-verktoy=pensel]")).to_have_attribute("aria-pressed", "false")
    side.locator("[data-storrelse='3']").click()
    expect(side.locator("[data-storrelse='3']")).to_have_attribute("aria-pressed", "true")
    expect(side.locator("#valgt-farge")).to_have_attribute("data-farge", "#E53935")
    side.locator("button.fargestift[data-farge='#1F5FD6']").click()
    expect(side.locator("#valgt-farge")).to_have_attribute("data-farge", "#1F5FD6")
    expect(side.locator("button.fargestift[data-farge='#1F5FD6']")).to_have_attribute("aria-pressed", "true")


def test_15_fargestifter_og_regnbueknapp(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    expect(side.locator("button.fargestift")).to_have_count(15)
    expect(side.locator("#regnbue")).to_be_visible()


def test_regnbuepanelet_apnes_og_lukkes(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    expect(side.locator("#regnbuepanel")).to_be_hidden()
    side.locator("#regnbue").click()
    expect(side.locator("#regnbuepanel")).to_be_visible()
    expect(side.locator("canvas#fargeflate")).to_be_visible()
    side.locator("#lukk-regnbue").click()
    expect(side.locator("#regnbuepanel")).to_be_hidden()


OPPSETT_JS = """() => {
  const feil = [];
  const se = document.scrollingElement;
  if (se.scrollWidth > innerWidth || se.scrollHeight > innerHeight) feil.push(`siden ruller: ${se.scrollWidth}x${se.scrollHeight}`);
  for (const k of document.querySelectorAll('#tegneskjerm button')) {
    if (k.closest('[hidden]')) continue;
    const r = k.getBoundingClientRect();
    const navn = k.id || k.dataset.verktoy || k.dataset.storrelse || k.dataset.farge || k.className;
    if (r.width < 52 || r.height < 52) feil.push(`${navn} er ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) feil.push(`${navn} er utenfor skjermen`);
  }
  const a = document.getElementById('ark').getBoundingClientRect();
  if (Math.abs(a.width - a.height * 4 / 3) > 1.5) feil.push(`arket er ${a.width}x${a.height}`);
  if (a.width * a.height < 0.42 * innerWidth * innerHeight) feil.push(`arket er for lite: ${Math.round(a.width)}x${Math.round(a.height)}`);
  return feil;
}"""


@pytest.mark.parametrize("bredde,hoyde", SKJERMER)
def test_tegneskjermen_passer_skjermen(ny_side, base_url, bredde, hoyde):
    side = apne(ny_side, base_url, "#" + TEGNING, bredde, hoyde)
    expect(side.locator("#tegneskjerm")).to_be_visible()
    side.wait_for_timeout(200)
    assert side.evaluate(OPPSETT_JS) == []


@pytest.mark.parametrize("bredde,hoyde", SKJERMER)
def test_forsiden_passer_skjermen(ny_side, base_url, bredde, hoyde):
    side = apne(ny_side, base_url, "", bredde, hoyde)
    feil = side.evaluate("""() => {
      const feil = [];
      if (document.scrollingElement.scrollWidth > innerWidth) feil.push('ruller sidelengs');
      for (const k of document.querySelectorAll('#forside button.tema')) {
        const r = k.getBoundingClientRect();
        if (r.width < 52 || r.height < 52) feil.push(`${k.dataset.tema} er ${r.width}x${r.height}`);
        if (r.right > innerWidth + 0.5 || r.left < 0) feil.push(`${k.dataset.tema} er utenfor`);
      }
      return feil;
    }""")
    assert feil == []


def test_beroring_er_sperret_for_zoom_og_markering(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    stil = side.evaluate("""() => ({
      ark: getComputedStyle(document.getElementById('ark')).touchAction,
      body: getComputedStyle(document.body).touchAction,
      velg: getComputedStyle(document.body).userSelect || getComputedStyle(document.body).webkitUserSelect,
    })""")
    assert stil == {"ark": "none", "body": "manipulation", "velg": "none"}


# ---------- tegning, fyll, angre og farger ----------
# Koordinatene under er lerretskoordinater (1600×1200) = tegningskoordinater × 2.

RØD = [229, 57, 53, 255]  # #E53935, standardfargen
GRESS = (300, 1080)       # i fotball-spiss: bakken nede til venstre
HIMMEL = (300, 520)       # himmelen til venstre for gutten

PEKER_JS = """({ type, x, y, id }) => {
  const p = window.__fargelegg.tilSkjerm(x, y);
  document.getElementById('ark').dispatchEvent(new PointerEvent(type, {
    pointerId: id, clientX: p.x, clientY: p.y, pointerType: 'touch', isPrimary: id === 1,
    bubbles: true, cancelable: true, buttons: type === 'pointerup' ? 0 : 1,
  }));
}"""


def klar(side):
    side.evaluate("() => window.__fargelegg.venteRegioner()")


def piksel(side, x, y):
    return side.evaluate("([x, y]) => window.__fargelegg.piksel(x, y)", [x, y])


def peker(side, type_, x, y, id_=1):
    side.evaluate(PEKER_JS, {"type": type_, "x": x, "y": y, "id": id_})


def trykk(side, x, y):
    peker(side, "pointerdown", x, y)
    peker(side, "pointerup", x, y)


def dra(side, fra, til, steg=10, id_=1):
    peker(side, "pointerdown", *fra, id_)
    for i in range(1, steg + 1):
        peker(side, "pointermove", fra[0] + (til[0] - fra[0]) * i / steg, fra[1] + (til[1] - fra[1]) * i / steg, id_)
    peker(side, "pointerup", *til, id_)


def tegneside(ny_side, base_url, bredde=1180, hoyde=820):
    side = apne(ny_side, base_url, "#" + TEGNING, bredde, hoyde)
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    return side


def test_fyll_farger_feltet(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    assert piksel(side, *GRESS) == RØD
    assert piksel(side, *HIMMEL)[3] == 0


def nesten(a, b, slingring=2):
    return all(abs(x - y) <= slingring for x, y in zip(a, b))


def test_pensel_tegner(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    dra(side, (400, 300), (600, 300))
    assert nesten(piksel(side, 500, 300), RØD), piksel(side, 500, 300)


def test_tusj_har_skarp_kant_og_pensel_myk_kant(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("[data-verktoy=tusj]").click()
    dra(side, (300, 300), (700, 300))           # tykkelse 48 px
    assert piksel(side, 500, 320)[3] == 255
    assert piksel(side, 500, 330)[3] == 0
    side.locator("[data-verktoy=pensel]").click()
    dra(side, (300, 700), (700, 700))
    assert piksel(side, 500, 700)[3] == 255
    assert 0 < piksel(side, 500, 723)[3] < 255


def test_visk_fjerner_maling(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    side.locator("[data-verktoy=visk]").click()
    dra(side, (GRESS[0] - 60, GRESS[1]), (GRESS[0] + 60, GRESS[1]))
    assert piksel(side, *GRESS)[3] == 0


def test_angre_fjerner_siste_handling(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    expect(side.locator("#angre")).to_have_attribute("aria-disabled", "true")
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    side.locator("button.fargestift[data-farge='#1F5FD6']").click()
    trykk(side, *HIMMEL)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(HIMMEL))
    expect(side.locator("#angre")).to_have_attribute("aria-disabled", "false")
    side.locator("#angre").click()
    assert piksel(side, *HIMMEL)[3] == 0
    assert piksel(side, *GRESS) == RØD
    side.locator("#angre").click()
    assert piksel(side, *GRESS)[3] == 0
    expect(side.locator("#angre")).to_have_attribute("aria-disabled", "true")
    side.locator("#angre").click(force=True)  # ingenting å angre: skal ikke gi feil
    assert piksel(side, *GRESS)[3] == 0


def test_tom_krever_a_holde_inne(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    tom = side.locator("#tom")
    tom.hover()
    side.mouse.down()
    side.wait_for_timeout(100)
    side.mouse.up()
    side.wait_for_timeout(900)
    assert piksel(side, *GRESS) == RØD, "et kort trykk skal ikke tømme arket"
    side.mouse.down()
    side.wait_for_timeout(900)
    side.mouse.up()
    assert piksel(side, *GRESS)[3] == 0
    side.locator("#angre").click()
    assert piksel(side, *GRESS) == RØD


def test_regnbuepanel_velger_farge(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    side.locator("#regnbue").click()
    flate = side.locator("canvas#fargeflate")
    boks = flate.bounding_box()
    px, py = 85, 85  # piksel i fargeflaten (340×170)
    flate.click(position={"x": (px + 0.5) / 340 * boks["width"], "y": (py + 0.5) / 170 * boks["height"]})
    forventet = side.evaluate(
        "async ([u, v]) => (await import('./farger.js')).fargeIFlate(u, v)", [(px + 0.5) / 340, (py + 0.5) / 170])
    expect(side.locator("#valgt-farge")).to_have_attribute("data-farge", forventet)
    expect(side.locator("#regnbuepanel")).to_be_hidden()
    expect(side.locator("#regnbue")).to_have_attribute("aria-pressed", "true")
    expect(side.locator("button.fargestift[aria-pressed=true]")).to_have_count(0)


def test_bare_forste_finger_tegner(ny_side, base_url):
    side = tegneside(ny_side, base_url)
    peker(side, "pointerdown", 300, 300, 1)
    peker(side, "pointermove", 400, 300, 1)
    peker(side, "pointerdown", 300, 900, 2)
    for x in range(350, 751, 50):
        peker(side, "pointermove", x, 900, 2)
    peker(side, "pointerup", 750, 900, 2)
    peker(side, "pointerup", 400, 300, 1)
    assert piksel(side, 350, 300)[3] > 0
    assert piksel(side, 550, 900)[3] == 0, "den andre fingeren skal ikke tegne"


def test_fyll_med_en_gang_etter_apning_blir_ikke_borte(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + TEGNING)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)  # uten å vente på regionkartet
    side.evaluate("() => window.__fargelegg.venteRegioner()")
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    assert piksel(side, *GRESS) == RØD


def test_snu_ipaden_beholder_malingen_og_treffer_riktig(ny_side, base_url):
    side = tegneside(ny_side, base_url, 1180, 820)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))
    side.set_viewport_size({"width": 820, "height": 1180})
    side.wait_for_timeout(300)
    assert piksel(side, *GRESS) == RØD
    side.locator("[data-verktoy=tusj]").click()
    dra(side, (760, 200), (840, 200))
    assert nesten(piksel(side, 800, 200), RØD), piksel(side, 800, 200)  # strøk tegnes av nettleseren: ±2 i avrunding


# ---------- hjemskjermapp og uten nett ----------

def test_virker_uten_nett(ny_side, base_url):
    side = apne(ny_side, base_url)
    side.wait_for_function(
        "() => navigator.serviceWorker.getRegistration().then((r) => !!(r && r.active))", timeout=10000)
    side.reload()
    side.wait_for_function("() => navigator.serviceWorker.controller !== null", timeout=10000)
    side.context.set_offline(True)
    side.reload()
    expect(side.locator("#forside")).to_be_visible()
    side.locator("button.tema[data-tema=fotball]").click()
    side.locator(f"button.flis[data-id={TEGNING}]").click()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    side.locator("[data-verktoy=fyll]").click()
    trykk(side, *GRESS)
    side.wait_for_function("([x, y]) => window.__fargelegg.piksel(x, y)[3] === 255", arg=list(GRESS))


def test_manifest_og_ikoner(ny_side, base_url):
    side = apne(ny_side, base_url)
    manifest = side.evaluate("async () => (await fetch(document.querySelector('link[rel=manifest]').href)).json()")
    assert manifest["short_name"] == "Fargelegg"
    assert manifest["display"] == "standalone"
    assert manifest["orientation"] == "any"
    for ikon in manifest["icons"]:
        assert side.evaluate("async (src) => (await fetch(src)).ok", ikon["src"]), ikon["src"]
    assert side.locator("link[rel=apple-touch-icon]").count() == 1
