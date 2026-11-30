"""ENGANGSVERKTØY: gjorde søkekatalogen (markdown) om til rampenisse/data/del-2.js … del-7.js.

Etter første kjøring er datafilene redigert for hånd. IKKE kjør dette på nytt uten å ta vare på endringene.

Bruk: python verktoy/katalog_til_data.py "<sti til katalogen>.md"
Gruppe N i katalogen blir del-(N+1).js. del-1.js er skrevet for hånd og røres ikke.
"""
import json
import re
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "rampenisse" / "data"


def lag_id(tittel):
    t = tittel.lower().replace("æ", "ae").replace("ø", "o").replace("å", "a")
    t = re.sub(r"[éèê]", "e", t)
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t


ADJEKTIV_SLUTT = re.compile(
    r"(?:^|\s)(?:stor|stort|store|bred|bredt|brede|lett|lette|liten|lite|små|tom|tomt|tomme|myk|mykt|myke|"
    r"ren|rent|rene|hvit|hvitt|hvite|rød|rødt|røde|gammel|gammelt|gamle|lang|langt|lange|tykk|tykt|tykke|"
    r"tynn|tynt|tynne|blank|klar|klart|gjennomsiktig|flat|flatt|flate|rund|rundt|runde|høy|høyt|høye|"
    r"grunn|grunt|dyp|dypt|myk|ny|nytt|nye|tørr|tørt|tørre)$", re.IGNORECASE)

# Rettelser gjort for hånd etter første gjennomgang (ord i kontrollen og for lange punkter).
FIKS = {
    "Papirlommetørkle. Bruk aldri ekte medisiner": "Papirlommetørkle",
    "Dukkesko eller andre små ting som er store nok til at 5-åringen ikke kan svelge dem":
        "Dukkeklær eller andre ting som er for store til å svelges",
    "Godteri (grønne seigmenn som salat, røde som tomat, sjokoladebiter som kjøtt) (kjøpes)":
        "Godteri: grønne og røde seigmenn og sjokoladebiter (kjøpes)",
}


def del_opp_liste(tekst):
    """Deler «a, b (x, y), c» på komma som ikke står inni parentes."""
    deler, dybde, gjeldende = [], 0, ""
    for tegn in tekst:
        if tegn == "(":
            dybde += 1
        elif tegn == ")":
            dybde = max(0, dybde - 1)
        if tegn == "," and dybde == 0:
            deler.append(gjeldende)
            gjeldende = ""
        else:
            gjeldende += tegn
    deler.append(gjeldende)
    # «et stort, tomt glass» skal ikke bli to punkter: slå sammen biter uten substantiv.
    sammen = []
    for d in deler:
        if sammen and ADJEKTIV_SLUTT.search(sammen[-1].strip()) and len(sammen[-1].split()) <= 3:
            sammen[-1] = sammen[-1].rstrip() + "," + d
        else:
            sammen.append(d)
    deler = sammen
    ut = []
    for d in deler:
        d = d.strip().rstrip(".")
        if d:
            ut.append(d[0].upper() + d[1:])
    return ut


def del_opp_steg(tekst):
    biter = re.split(r"(?:^|\s)\d\.\s+", " " + tekst.strip())
    return [b.strip() for b in biter if b.strip()]


def les_katalog(sti):
    grupper = {}
    gruppe = None
    strek = None
    for linje in Path(sti).read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## Gruppe (\d+):", linje)
        if m:
            gruppe = int(m.group(1))
            grupper[gruppe] = []
            continue
        if linje.startswith("## "):
            gruppe = None
            continue
        if gruppe is None:
            continue
        if linje.startswith("### "):
            strek = {"tittel": linje[4:].strip()}
            grupper[gruppe].append(strek)
            continue
        m = re.match(r"^- ([^:]+):\s*(.*)$", linje)
        if m and strek is not None:
            strek[m.group(1).strip()] = m.group(2).strip()
    return grupper


def anforsel(tekst):
    """Bytter "rette" anførselstegn til norske «sjevroner»."""
    return re.sub(r'"([^"]*)"', lambda m: "«" + m.group(1) + "»", tekst)


def til_strek(r):
    lapp = r.get("Lapp fra nissen", "–").strip().strip("«»\"").strip()
    strek = {
        "id": lag_id(r["tittel"]),
        "tittel": r["tittel"],
        "hva": anforsel(r["Hva skjer"]),
        "trenger": [FIKS.get(x, anforsel(x)) for x in del_opp_liste(r["Du trenger"])],
        "steg": [anforsel(x) for x in del_opp_steg(r["Slik gjør du"])],
    }
    if lapp and lapp not in ("–", "-"):
        strek["lapp"] = anforsel(lapp)
    strek["rot"] = r["Rot"].strip().lower()
    strek["nissefigur"] = r["Krever nissefigur"].strip().lower().startswith("ja")
    strek["tegning"] = r["Tegning nyttig"].strip().lower().startswith("ja")
    return strek


def skriv_del(nummer, gruppenavn, streker):
    linjer = [f"// Rampestreker, del {nummer}: {gruppenavn}.",
              "// Laget fra søkekatalogen med verktoy/katalog_til_data.py og deretter redigert for hånd.",
              "export default ["]
    for s in streker:
        linjer.append("  " + json.dumps(s, ensure_ascii=False, indent=2).replace("\n", "\n  ") + ",")
    linjer.append("];")
    (DATA / f"del-{nummer}.js").write_text("\n".join(linjer) + "\n", encoding="utf-8")


def main():
    katalog = sys.argv[1]
    tekst = Path(katalog).read_text(encoding="utf-8")
    navn = dict(re.findall(r"^## Gruppe (\d+): (.+)$", tekst, flags=re.M))
    grupper = les_katalog(katalog)
    for gruppe, rader in sorted(grupper.items()):
        streker = [til_strek(r) for r in rader]
        skriv_del(gruppe + 1, navn[str(gruppe)], streker)
        print(f"del-{gruppe + 1}.js: {len(streker)} streker, {sum(s['tegning'] for s in streker)} med tegning")


if __name__ == "__main__":
    main()
