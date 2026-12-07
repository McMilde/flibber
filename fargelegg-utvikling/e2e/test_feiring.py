"""Tester feiringen bak stjerneknappen. Kjør: cd fargelegg-utvikling && python -m pytest e2e/test_feiring.py -q"""
import json
import re
from pathlib import Path

import pytest
from playwright.sync_api import expect

from test_fargelegg import OPPSETT_JS, SKJERMER, apne, klar, piksel, trykk
from test_tegninger import regionside  # noqa: F401 (fixture)

PROVE = json.loads((Path(__file__).resolve().parents[1] / "provepunkter.json").read_text("utf-8"))
VANLIG = "fotball-mal"  # et ark uten egen animasjon

SUM_JS = """() => {
  const c = document.getElementById('maling');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let s = 0;
  for (let i = 0; i < d.length; i++) s = (s * 31 + d[i]) % 2147483647;
  return s;
}"""


def tegning(ny_side, base_url, id_, bredde=1180, hoyde=820, **valg):
    side = apne(ny_side, base_url, "#" + id_, bredde, hoyde, **valg)
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    return side


def fargelegg(side, id_, antall=4):
    """Fyller de første prøvepunktene (tegningsenheter 800×600) med fyllbøtta."""
    side.locator("[data-verktoy=fyll]").click()
    for x, y in PROVE[id_][:antall]:
        trykk(side, x * 2, y * 2)
    side.wait_for_timeout(100)


def ark_animasjoner(side):
    return side.evaluate("() => document.getElementById('ark').getAnimations().length")


def klikk_pa_arket(side, x, y):
    """Et ekte klikk på skjermen der punktet (lerretskoordinater) ligger, så det treffer det som ligger øverst."""
    p = side.evaluate("([x, y]) => window.__fargelegg.tilSkjerm(x, y)", [x, y])
    side.mouse.click(p["x"], p["y"])


@pytest.mark.parametrize("bredde,hoyde", SKJERMER)
def test_stjerneknappen_finnes_pa_alle_skjermer(ny_side, base_url, bredde, hoyde):
    side = apne(ny_side, base_url, "#" + VANLIG, bredde, hoyde)
    knapp = side.locator(".handlinger #ferdig")
    expect(knapp).to_be_visible()
    expect(knapp).to_have_attribute("aria-label", "Ferdig")
    side.wait_for_timeout(200)
    b = knapp.bounding_box()
    assert b["x"] >= 0 and b["y"] >= 0 and b["x"] + b["width"] <= bredde and b["y"] + b["height"] <= hoyde
    assert side.evaluate(OPPSETT_JS) == []


def test_felles_feiring_pa_vanlig_ark(ny_side, base_url):
    side = tegning(ny_side, base_url, VANLIG)
    fargelegg(side, VANLIG)
    for_ = side.evaluate(SUM_JS)
    side.locator("#ferdig").click()
    expect(side.locator("#feiring")).to_have_count(1)
    assert side.locator("#feiring .stjerne").count() >= 10
    expect(side.locator("#feiring")).to_have_count(0, timeout=2500)
    assert side.evaluate(SUM_JS) == for_
    assert ark_animasjoner(side) == 0


def test_feiring_pa_blankt_ark(ny_side, base_url):
    side = tegning(ny_side, base_url, "blank")
    side.locator("#ferdig").click()
    expect(side.locator("#feiring .stjerne").first).to_be_attached()
    expect(side.locator("#feiring")).to_have_count(0, timeout=2500)


def test_trykk_pa_arket_hopper_over_og_maler_ikke(ny_side, base_url):
    side = tegning(ny_side, base_url, VANLIG)
    side.locator("[data-verktoy=tusj]").click()
    punkt = (300, 520)
    for_ = piksel(side, *punkt)
    side.locator("#ferdig").click()
    expect(side.locator("#feiring")).to_have_count(1)
    klikk_pa_arket(side, *punkt)
    expect(side.locator("#feiring")).to_have_count(0, timeout=300)
    assert piksel(side, *punkt) == for_
    assert ark_animasjoner(side) == 0


def test_to_trykk_gir_en_feiring(ny_side, base_url):
    side = tegning(ny_side, base_url, VANLIG)
    side.locator("#ferdig").click()
    side.locator("#ferdig").click()
    expect(side.locator("#feiring")).to_have_count(1)
    assert ark_animasjoner(side) <= 1
    side.wait_for_timeout(200)
    expect(side.locator("#feiring")).to_have_count(1)


def test_hjem_stopper_feiringen(ny_side, base_url):
    side = tegning(ny_side, base_url, VANLIG)
    side.locator("#ferdig").click()
    expect(side.locator("#feiring")).to_have_count(1)
    side.locator("#hjem").click()
    expect(side.locator("#feiring")).to_have_count(0)
    assert ark_animasjoner(side) == 0


def test_redusert_bevegelse_gir_bare_stjerner(ny_side, base_url):
    side = tegning(ny_side, base_url, VANLIG, reduced_motion="reduce")
    side.locator("#ferdig").click()
    expect(side.locator("#feiring .stjerne").first).to_be_attached()
    assert ark_animasjoner(side) == 0
    flytter = side.evaluate("""() => document.getAnimations().filter((a) =>
      a.effect.getKeyframes().some((k) => k.transform && k.transform !== 'none')).length""")
    assert flytter == 0


def test_virker_uten_lyd(ny_side, base_url):
    side = apne(ny_side, base_url, "#" + VANLIG,
                init_script="delete window.AudioContext; delete window.webkitAudioContext;")
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    side.locator("#ferdig").click()
    expect(side.locator("#feiring")).to_have_count(1)
    expect(side.locator("#feiring")).to_have_count(0, timeout=2500)


# ---------- favorittene: deler av tegningen som beveger seg ----------

# Punkter (tegningsenheter) som skal være med i delen, og punkter som ikke skal det.
DELPUNKTER = {
    "fotball-spiss": {
        "ball": ([(490, 360), (510, 335), (470, 385), (490, 397)], [(490, 300), (430, 360), (440, 410), (545, 360)]),
        "nett": ([(604, 287), (670, 330), (736, 445)], [(569, 350), (770, 250), (670, 230)]),
    },
    "dino-trex": {
        "hode": ([(530, 215), (488, 204), (590, 212), (450, 250)], [(527, 277), (420, 300), (520, 140)]),
        "kjeve": ([(527, 277), (560, 271), (590, 258)], [(527, 250), (420, 300), (480, 330), (450, 250)]),
    },
    "rom-rakett": {
        "rakett": ([(458, 140), (417, 253), (277, 388), (437, 447), (366, 394), (354, 427), (337, 474)],
                   [(600, 400), (240, 478), (635, 141), (90, 300), (100, 150)]),
    },
    "bil-racer": {
        "bil": ([(290, 372), (500, 330), (340, 399), (480, 420), (540, 402), (140, 323), (139, 350), (692, 390), (400, 465)],
                [(400, 150), (400, 575), (50, 396), (700, 90), (70, 536), (400, 482), (400, 500), (220, 400), (604, 410)]),
        "bakhjul": ([(220, 400), (232, 425), (220, 444), (220, 497)], [(290, 372), (220, 515), (150, 470)]),
        "forhjul": ([(604, 410), (604, 448), (590, 457), (604, 497)], [(540, 402), (680, 470), (604, 520)]),
    },
    "bil-monstertruck": {
        "truck": ([(575, 285), (450, 215), (305, 265), (410, 316), (306, 304), (526, 304)],
                  [(100, 250), (200, 510), (610, 515), (160, 340), (300, 325), (520, 440)]),
        "bakhjul": ([(320, 384), (300, 384), (300, 440), (300, 325)], [(300, 470), (410, 316), (200, 384)]),
        "forhjul": ([(520, 384), (520, 440), (560, 400), (520, 325)], [(520, 470), (590, 280), (620, 384)]),
    },
    "maskin-brannbil": {
        "stige": ([(191, 166), (330, 223), (307, 213)],
                  [(250, 150), (300, 400), (130, 222), (600, 300), (586, 221), (465, 283)]),
        "plattform": ([(465, 283)], [(465, 330), (560, 300), (400, 260)]),
    },
    "robot-kjempe": {
        "arm": ([(260, 195), (214, 140), (273, 184)], [(320, 230), (250, 250), (300, 300), (400, 110)]),
        "kropp": ([(320, 230), (400, 280), (400, 365)], [(355, 430), (230, 300), (400, 110), (260, 195)]),
        "ojeV": ([(360, 135), (372, 146)], [(400, 140), (370, 183), (430, 140)]),
        "ojeH": ([(420, 135), (432, 146)], [(400, 140), (430, 183), (370, 140)]),
    },
    "ridder-drage": {
        "vinge": ([(300, 260), (240, 190)], [(160, 150), (360, 380), (262, 308)]),
        "kropp": ([(360, 380), (280, 400)], [(300, 492), (495, 290), (250, 200)]),
        "hode": ([(520, 215), (500, 135), (563, 128), (610, 210), (535, 170)],
                 [(495, 290), (690, 170), (400, 380), (620, 120)]),
    },
    "hav-hval": {
        "hval": ([(420, 300), (165, 300), (128, 250), (580, 280), (220, 340)],
                 [(400, 500), (300, 150), (468, 180)]),
        "fontene": ([(468, 180), (460, 150), (392, 198), (548, 192)], [(420, 300), (300, 150), (590, 124)]),
        "hav": ([(400, 500), (200, 520), (370, 376)], [(420, 300), (300, 150)]),
    },
    "jul-slede": {
        "slede": ([(240, 228), (402, 205), (495, 277), (250, 370), (380, 366), (390, 470), (660, 420), (248, 430),
                   (360, 431), (254, 180), (359, 150), (454, 199)],
                  [(400, 560), (697, 484), (400, 120), (250, 160), (60, 476), (550, 431)]),
    },
}

DELER_JS = """async ({ base, id, punkter }) => {
  const { lagRegioner } = await import(base + 'regioner.js');
  const { strekMaske, lagMasker } = await import(base + 'deler.js');
  const { ANIMASJONER } = await import(base + 'animasjoner.js');
  const img = new Image();
  img.src = base + 'tegninger/' + id + '.svg';
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 1600; c.height = 1200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1600, 1200);
  ctx.drawImage(img, 0, 0, 1600, 1200);
  const rgba = ctx.getImageData(0, 0, 1600, 1200).data;
  const deler = ANIMASJONER[id].deler;
  const masker = lagMasker(lagRegioner(rgba, 1600, 1200), strekMaske(rgba, 1600, 1200), deler);
  const ved = (m, [x, y]) => m[Math.round(y * 2) * 1600 + Math.round(x * 2)];
  const svar = {};
  deler.forEach((d, i) => {
    const [inne, ute] = punkter[d.navn] || [[], []];
    svar[d.navn] = { inne: inne.map((p) => ved(masker[i], p)), ute: ute.map((p) => ved(masker[i], p)) };
  });
  return svar;
}"""


@pytest.mark.parametrize("id_", sorted(DELPUNKTER))
def test_delene_treffer_riktig(regionside, base_url, id_):
    punkter = {navn: [list(map(list, inne)), list(map(list, ute))] for navn, (inne, ute) in DELPUNKTER[id_].items()}
    svar = regionside.evaluate(DELER_JS, {"base": base_url, "id": id_, "punkter": punkter})
    assert set(svar) == set(DELPUNKTER[id_]), "hver del trenger prøvepunkter"
    for navn, (inne, ute) in DELPUNKTER[id_].items():
        for p, v in zip(inne, svar[navn]["inne"]):
            assert v == 1, f"{navn}: {p} burde vært med"
        for p, v in zip(ute, svar[navn]["ute"]):
            assert v == 0, f"{navn}: {p} burde ikke vært med"


@pytest.mark.parametrize("id_", sorted(DELPUNKTER))
def test_favoritt_kjorer_og_tegningen_er_uendret(ny_side, base_url, id_):
    side = tegning(ny_side, base_url, id_)
    fargelegg(side, id_, antall=len(PROVE[id_]))
    for_ = side.evaluate(SUM_JS)
    side.locator("#ferdig").click()
    antall = side.evaluate(
        "async (id) => (await import('./animasjoner.js')).ANIMASJONER[id].lag.filter((l) => l.del).length", id_)
    expect(side.locator("#feiring .lag[data-del]")).to_have_count(antall)
    slutt = side.evaluate("() => Math.max(...document.getAnimations().map((a) => a.effect.getComputedTiming().endTime))")
    assert slutt <= 4000
    side.evaluate("() => document.getAnimations().forEach((a) => a.finish())")
    expect(side.locator("#feiring")).to_have_count(0)
    assert side.evaluate(SUM_JS) == for_


def test_feiring_rett_etter_apning(ny_side, base_url):
    side = apne(ny_side, base_url, "#fotball-spiss")
    side.locator("#ferdig").click()
    expect(side.locator("#feiring .lag[data-del=ball]")).to_have_count(1)


def test_nytt_ark_stopper_feiringen(ny_side, base_url):
    side = tegning(ny_side, base_url, "fotball-spiss")
    side.locator("#ferdig").click()
    expect(side.locator("#feiring .lag[data-del]").first).to_be_attached()
    side.evaluate("location.hash = '#fotball-mal'")
    expect(side.locator("img#strek")).to_have_attribute("src", re.compile("fotball-mal"))
    expect(side.locator("#feiring")).to_have_count(0)
    assert ark_animasjoner(side) == 0
