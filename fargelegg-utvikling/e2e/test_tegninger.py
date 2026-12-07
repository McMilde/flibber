"""Sjekker at fyllbøtta ikke renner ut i tegningene. Kjør: cd fargelegg-utvikling && python -m pytest e2e/test_tegninger.py -q

Hver tegning har prøvepunkter (fargelegg-utvikling/provepunkter.json) i bakgrunnen og i de viktigste delene.
Alle punktene må ligge i hvert sitt felt. Ligger to i samme felt, har en strek et hull.
"""
import json
from pathlib import Path

import pytest

PROVE = json.loads((Path(__file__).resolve().parents[1] / "provepunkter.json").read_text("utf-8"))

REGIONER_JS = """async ({ base, id, punkter }) => {
  const { lagRegioner } = await import(base + 'regioner.js');
  const img = new Image();
  img.src = base + 'tegninger/' + id + '.svg';
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 1600; c.height = 1200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1600, 1200);
  ctx.drawImage(img, 0, 0, 1600, 1200);
  const reg = lagRegioner(ctx.getImageData(0, 0, 1600, 1200).data, 1600, 1200, 0);
  return {
    antall: reg.antall,
    etiketter: punkter.map(([x, y]) => reg.etikett[Math.round(y * 2) * 1600 + Math.round(x * 2)]),
  };
}"""


@pytest.fixture(scope="module")
def regionside(nettleser, base_url):
    side = nettleser.new_page()
    side.goto(base_url + "regioner.js")  # samme opphav som tegningene
    side.set_content("<!doctype html><title>regioner</title>")
    yield side
    side.close()


@pytest.mark.parametrize("tegning", sorted(PROVE))
def test_fyllbotta_renner_ikke_ut(regionside, base_url, tegning):
    punkter = PROVE[tegning]
    svar = regionside.evaluate(REGIONER_JS, {"base": base_url, "id": tegning, "punkter": punkter})
    etiketter = svar["etiketter"]
    for i, e in enumerate(etiketter):
        assert e > 0, f"prøvepunkt {i} {punkter[i]} ligger på en strek"
    for i in range(len(etiketter)):
        for j in range(i + 1, len(etiketter)):
            assert etiketter[i] != etiketter[j], f"lekkasje: prøvepunkt {i} {punkter[i]} og {j} {punkter[j]} er i samme felt"
    assert svar["antall"] >= 6, f"bare {svar['antall']} felt"
