"""Tester «nytt ark» i Tegn selv. Kjør: cd fargelegg-utvikling && python -m pytest e2e -q"""
import re

from playwright.sync_api import expect

from test_fargelegg import apne, dra, klar


def tegn_selv(side):
    side.locator("button.tema[data-tema=tegn-selv]").click()


def test_tegn_selv_starter_med_nytt_ark_knapp(ny_side, base_url):
    side = apne(ny_side, base_url)
    tegn_selv(side)
    expect(side.locator(".flisene > *").first).to_have_attribute("id", "nytt-ark")
    expect(side.locator("#nytt-ark")).to_have_attribute("aria-label", "Nytt ark")
    expect(side.locator("button.flis[data-id=blank]")).to_be_visible()


def test_nytt_ark_knappen_finnes_bare_i_tegn_selv(ny_side, base_url):
    side = apne(ny_side, base_url)
    side.locator("button.tema[data-tema=fotball]").click()
    expect(side.locator("button.flis[data-id=fotball-spiss]")).to_be_visible()
    expect(side.locator("#nytt-ark")).to_have_count(0)


def test_nytt_ark_apner_et_blankt_ark(ny_side, base_url):
    side = apne(ny_side, base_url)
    tegn_selv(side)
    side.locator("#nytt-ark").click()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    assert re.fullmatch(r"#blank-\d+", side.evaluate("location.hash")), side.evaluate("location.hash")
    assert side.locator("img#strek").get_attribute("src").endswith("tegninger/blank.svg")


def test_ark_med_tegning_blir_liggende_forst_og_huskes(ny_side, base_url):
    side = apne(ny_side, base_url)
    tegn_selv(side)
    side.locator("#nytt-ark").click()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    klar(side)
    dra(side, (400, 400), (1200, 800))
    ny_id = side.evaluate("location.hash.slice(1)")
    side.evaluate("() => window.__fargelegg.lagreNa()")
    side.locator("#hjem").click()
    ark = side.locator("button.flis[data-id]")
    expect(ark).to_have_count(2)
    expect(ark.first).to_have_attribute("data-id", ny_id)
    side.reload()
    expect(side.locator(f"button.flis[data-id={ny_id}]")).to_be_visible()
    side.wait_for_function(
        "(id) => document.querySelector(`button.flis[data-id=${id}] img`).src.startsWith('blob:')", arg=ny_id)


def test_ubrukt_nytt_ark_forsvinner(ny_side, base_url):
    side = apne(ny_side, base_url)
    tegn_selv(side)
    side.locator("#nytt-ark").click()
    expect(side.locator("#tegneskjerm")).to_be_visible()
    side.locator("#hjem").click()
    expect(side.locator("#forside")).to_be_visible()
    expect(side.locator("button.flis[data-id]")).to_have_count(1)
    expect(side.locator("button.flis[data-id=blank]")).to_be_visible()


def test_lenke_til_nytt_ark_apner_blankt_ark(ny_side, base_url):
    side = apne(ny_side, base_url, "#blank-1733600000000")
    expect(side.locator("#tegneskjerm")).to_be_visible()
    assert side.locator("img#strek").get_attribute("src").endswith("tegninger/blank.svg")
