"""Skriver FILER-listen i fargelegg/sw.js på nytt ut fra filene som finnes i fargelegg/.

Bruk: cd fargelegg-utvikling && python verktoy/oppdater_filer.py
Husk å øke VERSJON i sw.js når endringen skal publiseres.
"""
import re
from pathlib import Path

MAPPE = Path(__file__).resolve().parents[2] / "fargelegg"
FORST = ["index.html", "style.css", "app.js"]


def main():
    filer = sorted(p.relative_to(MAPPE).as_posix() for p in MAPPE.rglob("*")
                   if p.is_file() and p.name != "sw.js" and not p.name.endswith(".txt"))
    liste = ["./"] + FORST + [f for f in filer if f not in FORST]
    sw = MAPPE / "sw.js"
    tekst = sw.read_text(encoding="utf-8")
    ny = "const FILER = [\n" + "".join(f"  '{f}',\n" for f in liste) + "];"
    tekst = re.sub(r"const FILER = \[[\s\S]*?\];", lambda _: ny, tekst, count=1)
    sw.write_text(tekst, encoding="utf-8")
    print(f"{len(liste)} filer i FILER")


if __name__ == "__main__":
    main()
