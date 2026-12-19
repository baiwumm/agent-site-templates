/**
 * Minimal, dependency-free image size reader for the preview formats the repository
 * accepts. It reads only headers; it does not decode pixels.
 */

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SOF_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

/**
 * Returns `{ format, width, height }` for PNG, JPEG, WebP and AVIF buffers, or `null`
 * when the format is unknown or the header cannot be parsed.
 */
export function readImageSize(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  return (
    readPng(buffer) ??
    readJpeg(buffer) ??
    readWebp(buffer) ??
    readAvif(buffer) ??
    null
  );
}

function readPng(buffer) {
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  if (buffer.toString('ascii', 12, 16) !== 'IHDR') return null;

  return {
    format: 'png',
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function readJpeg(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;

  let offset = 2;

  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    let marker = buffer[offset + 1];
    while (marker === 0xff) {
      offset += 1;
      marker = buffer[offset + 1];
    }
    offset += 2;

    // Standalone markers without a payload.
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (marker === 0xd9 || marker === 0xda) break;

    if (offset + 2 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2) break;

    if (SOF_MARKERS.has(marker)) {
      if (offset + 7 > buffer.length) return null;
      return {
        format: 'jpeg',
        height: buffer.readUInt16BE(offset + 3),
        width: buffer.readUInt16BE(offset + 5),
      };
    }

    offset += segmentLength;
  }

  return null;
}

function readWebp(buffer) {
  if (buffer.length < 25) return null;
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null;

  const chunk = buffer.toString('ascii', 12, 16);

  if (chunk === 'VP8X' && buffer.length >= 30) {
    return {
      format: 'webp',
      width: buffer.readUIntLE(24, 3) + 1,
      height: buffer.readUIntLE(27, 3) + 1,
    };
  }

  if (chunk === 'VP8 ' && buffer.length >= 30) {
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) return null;
    return {
      format: 'webp',
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }

  if (chunk === 'VP8L' && buffer.length >= 25) {
    if (buffer[20] !== 0x2f) return null;
    const bits = buffer.readUInt32LE(21);
    return {
      format: 'webp',
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }

  return null;
}

function readAvif(buffer) {
  if (buffer.length < 16 || buffer.toString('ascii', 4, 8) !== 'ftyp') return null;

  const ftypSize = Math.min(buffer.readUInt32BE(0), buffer.length);
  const brands = buffer.toString('ascii', 8, Math.max(12, ftypSize));
  if (!brands.includes('avif') && !brands.includes('avis')) return null;

  const size = findIspe(buffer, 0, buffer.length, 0);
  if (!size) return null;

  return { format: 'avif', ...size };
}

function findIspe(buffer, start, end, depth) {
  if (depth > 6) return null;

  let offset = start;

  while (offset + 8 <= end) {
    let size = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    let header = 8;

    if (size === 1) {
      if (offset + 16 > end) return null;
      size = Number(buffer.readBigUInt64BE(offset + 8));
      header = 16;
    } else if (size === 0) {
      size = end - offset;
    }

    if (size < header || offset + size > end) return null;

    if (type === 'ispe') {
      if (size < header + 12) return null;
      const payload = offset + header;
      return {
        width: buffer.readUInt32BE(payload + 4),
        height: buffer.readUInt32BE(payload + 8),
      };
    }

    // `meta` is a FullBox: 4 bytes of version and flags before its children.
    if (type === 'meta') {
      const found = findIspe(buffer, offset + header + 4, offset + size, depth + 1);
      if (found) return found;
    } else if (type === 'iprp' || type === 'ipco' || type === 'moov' || type === 'trak') {
      const found = findIspe(buffer, offset + header, offset + size, depth + 1);
      if (found) return found;
    }

    offset += size;
  }

  return null;
}