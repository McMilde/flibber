"""Nettlesertester for Rampenisse generator. Kjør: cd rampenisse-utvikling && python -m pytest e2e -q"""
from playwright.sync_api import expect

KJENT_ID = "nissen-fisker-godteri"
KJENT_TITTEL = "Nissen er på fisketur"
UTEN_TEGNING_ID = "gronn-melk"
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")


def generer(side):
    side.get_by_role("button", name="Generer rampestrek").click()


def gjeldende_id(side):
    return side.locator("#strek").get_attribute("data-id")


def antall_streker(side):
    return side.evaluate("async () => (await import('./streker.js')).STREKER.length")


def test_forste_besok_viser_velkomst_og_knapp(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    expect(side.locator("h1")).to_have_text("Rampenisse generator")
    expect(side.get_by_role("button", name="Generer rampestrek")).to_be_visible()
    expect(side.locator("#velkomst")).to_be_visible()
    expect(side.locator("#strek")).to_be_hidden()


def test_generer_viser_strek(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    generer(side)
    expect(side.locator("#strek h2")).to_be_visible()
    assert side.locator("#strek h2").inner_text().strip()
    assert side.locator("#trenger li").count() >= 1
    assert 2 <= side.locator("#steg li").count() <= 4
    assert side.evaluate("location.hash") == "#" + gjeldende_id(side)
    expect(side.locator("#velkomst")).to_be_hidden()


def test_ingen_gjentakelse_pa_rad(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    n = min(30, antall_streker(side))
    sett = []
    for _ in range(n):
        generer(side)
        sett.append(gjeldende_id(side))
    assert len(set(sett)) == n, f"gjentakelse før alle var vist: {sett}"


def test_husker_sette_streker_etter_ny_innlasting(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    generer(side)
    forste = gjeldende_id(side)
    side.goto(base_url)  # uten lenke-id
    n = antall_streker(side)
    for _ in range(n - 1):
        generer(side)
        assert gjeldende_id(side) != forste


def test_delt_lenke_apner_strek(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#" + KJENT_ID)
    expect(side.locator("#strek h2")).to_have_text(KJENT_TITTEL)


def test_ukjent_lenke_gir_melding_og_strek(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#finnes-ikke")
    expect(side.locator("#melding")).to_contain_text("Fant ikke den rampestreken")
    expect(side.locator("#strek h2")).to_be_visible()


def test_lagring_blokkert(ny_side, base_url):
    blokker = """
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blokkert', 'SecurityError'); } });
    """
    side = ny_side(init_script=blokker)
    side.goto(base_url)
    generer(side)
    expect(side.locator("#strek h2")).to_be_visible()
    forste = gjeldende_id(side)
    generer(side)
    assert gjeldende_id(side) != forste


def test_del_med_share_api_sender_lenke(ny_side, base_url):
    side = ny_side(init_script="navigator.share = (d) => { window.__delt = d; return Promise.resolve(); };")
    side.goto(base_url + "#" + KJENT_ID)
    side.get_by_role("button", name="Del").click()
    delt = side.evaluate("window.__delt")
    assert delt["url"].endswith("/rampenisse/#" + KJENT_ID)
    assert KJENT_TITTEL in delt["title"]


def test_del_uten_share_api_kopierer(ny_side, base_url):
    side = ny_side(init_script="Object.defineProperty(Navigator.prototype, 'share', { value: undefined, configurable: true });",
                   permissions=["clipboard-read", "clipboard-write"])
    side.goto(base_url + "#" + KJENT_ID)
    side.get_by_role("button", name="Del").click()
    expect(side.locator("#melding")).to_contain_text("Lenken er kopiert")
    assert side.evaluate("navigator.clipboard.readText()").endswith("#" + KJENT_ID)


def test_del_avbrutt_gir_ingen_feil(ny_side, base_url):
    side = ny_side(init_script="navigator.share = () => Promise.reject(new DOMException('avbrutt', 'AbortError'));")
    side.goto(base_url + "#" + KJENT_ID)
    side.get_by_role("button", name="Del").click()
    side.wait_for_timeout(300)
    expect(side.locator("#melding")).to_have_text("")


def test_tegning_vises(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#" + KJENT_ID)
    figur = side.locator("#strek figure")
    expect(figur).to_be_visible()
    boks = figur.locator("svg use[href='#nisse-sitter']").bounding_box()
    assert boks and boks["height"] > 60, f"nissen ble ikke tegnet: {boks}"


def test_strek_uten_tegning_har_ingen_figur(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#" + UTEN_TEGNING_ID)
    expect(side.locator("#strek h2")).to_be_visible()
    expect(side.locator("#strek figure")).to_be_hidden()


def test_ingen_sidelengs_rulling(ny_side, base_url):
    for bredde, hoyde in [(390, 540), (390, 780), (1366, 768), (320, 568)]:
        side = ny_side(bredde, hoyde)
        side.goto(base_url + "#" + KJENT_ID)
        expect(side.locator("#strek h2")).to_be_visible()
        bredder = side.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
        assert bredder[0] <= bredder[1], f"sidelengs rulling ved {bredde}x{hoyde}: {bredder}"


def test_knappen_er_synlig_pa_lav_skjerm(ny_side, base_url):
    side = ny_side(390, 540)
    side.goto(base_url + "#" + KJENT_ID)
    knapp = side.get_by_role("button", name="Generer rampestrek")
    expect(knapp).to_be_in_viewport()


def test_installasjonshjelp_ios(ny_side, base_url):
    side = ny_side(user_agent=IPHONE_UA)
    side.goto(base_url)
    side.get_by_role("button", name="Legg til på hjemskjermen").click()
    expect(side.locator("#installer-hjelp")).to_be_visible()
    expect(side.locator("#installer-hjelp")).to_contain_text("Legg til på Hjem-skjerm")
    expect(side.locator("#installer-hjelp")).to_contain_text("…")


def test_ny_runde_gir_beskjed(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    for _ in range(antall_streker(side)):
        generer(side)
    expect(side.locator("#melding")).to_have_text("")
    generer(side)
    expect(side.locator("#melding")).to_contain_text("Du har sett alle rampestrekene")


def test_etter_trykk_vises_kortet_overst(ny_side, base_url):
    side = ny_side(390, 780)
    side.goto(base_url + "#" + KJENT_ID)
    side.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    generer(side)
    side.wait_for_timeout(900)
    topp = side.locator("#kort-ramme").bounding_box()["y"]
    assert -5 <= topp <= 40, f"kortet starter {topp}px fra toppen av skjermen"


def test_pc_viser_tittel_og_tegning_uten_rulling(ny_side, base_url):
    side = ny_side(1366, 768)
    side.goto(base_url + "#" + KJENT_ID)
    expect(side.locator("#strek h2")).to_be_in_viewport(ratio=1)
    expect(side.locator("#steg")).to_be_in_viewport(ratio=0.5)
    expect(side.locator("#tegning")).to_be_in_viewport(ratio=0.8)


def test_manifest_og_ikoner(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    href = side.locator("link[rel=manifest]").get_attribute("href")
    svar = side.request.get(base_url + href)
    assert svar.ok
    m = svar.json()
    assert m["name"] == "Rampenisse generator"
    assert m["short_name"] == "Rampenisse"
    assert m["start_url"] == "./" and m["scope"] == "./" and m["display"] == "standalone"
    formaal = set()
    for ikon in m["icons"]:
        bilde = side.request.get(base_url + ikon["src"])
        assert bilde.ok, ikon["src"]
        b, h = (int(x) for x in ikon["sizes"].split("x"))
        data = bilde.body()
        assert data[:8] == b"\x89PNG\r\n\x1a\n", ikon["src"]
        assert int.from_bytes(data[16:20], "big") == b and int.from_bytes(data[20:24], "big") == h, ikon["src"]
        formaal.add(ikon.get("purpose", "any"))
    assert {"any", "maskable"} <= formaal
    for rel in ["apple-touch-icon", "icon"]:
        assert side.request.get(base_url + side.locator(f"link[rel={rel}]").get_attribute("href")).ok
    og = side.locator("meta[property='og:image']").get_attribute("content")
    assert og == "https://flibber.no/rampenisse/ikon/del-bilde.png"
    assert side.request.get(base_url + "ikon/del-bilde.png").ok


def _vent_pa_service_worker(side):
    side.wait_for_function("navigator.serviceWorker.controller !== null", timeout=10000)


def test_service_worker_omfang(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    _vent_pa_service_worker(side)
    omfang = side.evaluate("navigator.serviceWorker.getRegistration().then(r => r && r.scope)")
    assert omfang.endswith("/rampenisse/")


def test_virker_uten_nett(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    _vent_pa_service_worker(side)
    side.wait_for_timeout(500)
    side.context.set_offline(True)
    side.reload()
    generer(side)
    expect(side.locator("#strek h2")).to_be_visible()
    side.goto(base_url + "#" + KJENT_ID)
    expect(side.locator("#strek h2")).to_have_text(KJENT_TITTEL)
    expect(side.locator("#tegning")).to_be_visible()


def test_velkomst_viser_antall_streker(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    n = antall_streker(side)
    expect(side.locator("#velkomst")).to_contain_text(f"Nissen har {n} rampestreker i sekken")


def test_merke_start_for_leggetid(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#nissens-trylleaker")
    expect(side.locator("#merker")).to_contain_text("Start før leggetid")
    side.goto(base_url + "#" + KJENT_ID)
    expect(side.locator("#merker")).not_to_contain_text("Start før leggetid")


def test_lenker_med_sporingskode_lagres_ikke_som_egne_kopier(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    _vent_pa_service_worker(side)
    side.goto(base_url + "?fbclid=abc123#" + KJENT_ID)
    expect(side.locator("#strek h2")).to_have_text(KJENT_TITTEL)
    side.wait_for_timeout(800)
    nokler = side.evaluate("""async () => {
        const navn = (await caches.keys()).filter(n => n.startsWith('rampenisse-'));
        const ut = [];
        for (const n of navn) for (const r of await (await caches.open(n)).keys()) ut.push(r.url);
        return ut;
    }""")
    assert nokler, "ingenting i hurtiglageret"
    assert not [u for u in nokler if "?" in u], f"kopier med spørrestreng: {[u for u in nokler if '?' in u]}"


def test_ny_strek_leses_opp_for_skjermleser(ny_side, base_url):
    side = ny_side()
    side.goto(base_url)
    generer(side)
    tittel = side.locator("#strek h2").inner_text()
    kunngjoring = side.locator("#kunngjoring")
    assert kunngjoring.get_attribute("aria-live") == "polite"
    expect(kunngjoring).to_have_text(f"Ny rampestrek: {tittel}")


def test_fokus_er_tydelig_pa_hvit_bakgrunn(ny_side, base_url):
    side = ny_side()
    side.goto(base_url + "#" + KJENT_ID)
    side.locator("#del").focus()
    side.keyboard.press("Shift+Tab")
    side.keyboard.press("Tab")
    farge = side.locator("#del").evaluate("e => getComputedStyle(e).outlineColor")
    assert farge == "rgb(23, 57, 43)", f"fokusringen på hvitt er {farge}"
