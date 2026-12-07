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

def test_forside_viser_9_temaknapper_og_flisene_til_valgt_tema(ny_side, base_url):
    side = apne(ny_side, base_url)
    expect(side.locator("#forside")).to_be_visible()
    expect(side.locator("button.tema")).to_have_count(9)
    side.locator("button.tema[data-tema=fotball]").click()
    expect(side.locator("button.tema[data-tema=fotball]")).to_have_attribute("aria-pressed", "true")
    expect(side.locator("#forside button.flis")).to_have_count(antall_i_tema(side, "fotball"))
    side.locator("button.tema[data-tema=tegn-selv]").click()
    expect(side.locator("button.flis[data-id=blank]")).to_be_visible()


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
