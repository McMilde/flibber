// Husker utsnitt av malingen slik den var før hver handling, så de kan angres.
// Gamle steg kastes når det blir for mange eller de tar for mye minne,
// men det siste steget beholdes alltid.

export class Angrestakk {
  constructor({ maksSteg = 30, maksBytes = 60_000_000 } = {}) {
    this.maksSteg = maksSteg;
    this.maksBytes = maksBytes;
    this.steg = [];
    this._bytes = 0;
  }

  legg(steg) {
    this.steg.push(steg);
    this._bytes += steg.bilde.data.length;
    while (this.steg.length > 1 && (this.steg.length > this.maksSteg || this._bytes > this.maksBytes)) {
      this._bytes -= this.steg.shift().bilde.data.length;
    }
  }

  ta() {
    const steg = this.steg.pop();
    if (steg) this._bytes -= steg.bilde.data.length;
    return steg;
  }

  tom() {
    this.steg = [];
    this._bytes = 0;
  }

  get antall() {
    return this.steg.length;
  }

  get bytes() {
    return this._bytes;
  }
}
