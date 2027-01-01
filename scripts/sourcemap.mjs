// Lightweight Source Map v3 builder for assembled JS bundles.
// Maps every emitted line back to its original source file and 1-based line number.
const VLQ_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function encodeVlq(value) {
  let vlq = value < 0 ? ((-value) << 1) + 1 : value << 1;
  let encoded = '';
  do {
    let digit = vlq & 31;
    vlq >>>= 5;
    if (vlq > 0) digit |= 32;
    encoded += VLQ_CHARS[digit];
  } while (vlq > 0);
  return encoded;
}

export class SourceMapBundle {
  constructor(outputFile) {
    this.outputFile = outputFile;
    this.chunks = [];
    this.sources = [];
    this.sourceIndex = new Map();
    this.lineMappings = [];
    this.prevSourceIdx = 0;
    this.prevOrigLine = 0;
    this.atLineStart = true;
  }

  _getSourceIndex(sourcePath) {
    if (!this.sourceIndex.has(sourcePath)) {
      this.sourceIndex.set(sourcePath, this.sources.length);
      this.sources.push(sourcePath);
    }
    return this.sourceIndex.get(sourcePath);
  }

  append(text, sourcePath = null, startLine = 0) {
    const normalized = text.replace(/\r\n/g, '\n');
    this.chunks.push(normalized);

    const lines = normalized.split('\n');
    const srcIdx = sourcePath ? this._getSourceIndex(sourcePath) : -1;

    for (let i = 0; i < lines.length; i++) {
      if (i > 0) {
        this.lineMappings.push(';');
        this.atLineStart = true;
      }
      if (lines[i].length > 0 && this.atLineStart && srcIdx >= 0) {
        const origLine = startLine + i;
        const seg =
          encodeVlq(0) +
          encodeVlq(srcIdx - this.prevSourceIdx) +
          encodeVlq(origLine - this.prevOrigLine) +
          encodeVlq(0);
        this.lineMappings.push(seg);
        this.prevSourceIdx = srcIdx;
        this.prevOrigLine = origLine;
        this.atLineStart = false;
      }
    }
  }

  toResult() {
    const mapFile = `${this.outputFile}.map`;
    const code = `${this.chunks.join('')}\n//# sourceMappingURL=${mapFile}\n`;
    const map = JSON.stringify({
      version: 3,
      file: this.outputFile,
      sources: this.sources,
      names: [],
      mappings: this.lineMappings.join(''),
    });
    return { code, map, mapFile };
  }
}
