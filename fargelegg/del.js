// Lager et ferdig bilde av tegningen (hvit bakgrunn, maling og streker) og deler eller laster det ned.

export function settSammen(maling, strekImg, bredde, hoyde) {
  const c = document.createElement('canvas');
  c.width = bredde;
  c.height = hoyde;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, bredde, hoyde);
  ctx.drawImage(maling, 0, 0, bredde, hoyde);
  if (strekImg && strekImg.complete && strekImg.naturalWidth > 0) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(strekImg, 0, 0, bredde, hoyde);
    ctx.globalCompositeOperation = 'source-over';
  }
  return c;
}

export function tilBlob(lerret, type = 'image/png', kvalitet) {
  return new Promise((ok, feil) => {
    lerret.toBlob((b) => (b ? ok(b) : feil(new Error('kunne ikke lage bilde'))), type, kvalitet);
  });
}

// iPad: delemenyen, der «Arkiver bilde» lagrer i Bilder. Ellers (PC): vanlig nedlasting.
export async function delBilde(blob, filnavn) {
  const fil = new File([blob], filnavn, { type: blob.type });
  if (navigator.canShare && navigator.share && navigator.canShare({ files: [fil] })) {
    try {
      await navigator.share({ files: [fil] });
      return 'delt';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'avbrutt';
      // annen feil: prøv nedlasting i stedet
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filnavn;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return 'lastet-ned';
}
