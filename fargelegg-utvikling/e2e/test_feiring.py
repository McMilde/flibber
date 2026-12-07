"""Tester feiringen bak stjerneknappen. Kjør: cd fargelegg-utvikling && python -m pytest e2e/test_feiring.py -q"""
import json
from pathlib import Path

import pytest
from playwright.sync_api import expect

from test_fargelegg import OPPSETT_JS, SKJERMER, apne, klar, piksel, trykk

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
