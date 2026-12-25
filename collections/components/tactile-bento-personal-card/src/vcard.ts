export interface VCardContact {
  name: string;
  role: string;
  email: string;
  website: string;
  city: string;
  handle: string;
}

function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function sanitizeUri(value: string): string {
  // URLs are URI values rather than TEXT values; remove line breaks to prevent injection.
  return value.trim().replace(/[\r\n]/g, '');
}

function utf8ByteLength(character: string): number {
  const codePoint = character.codePointAt(0) ?? 0;
  if (codePoint <= 0x7f) return 1;
  if (codePoint <= 0x7ff) return 2;
  if (codePoint <= 0xffff) return 3;
  return 4;
}

/** Fold to 75 UTF-8 octets per physical line, including continuation whitespace. */
function foldLine(line: string): string {
  const segments: string[] = [];
  let segment = '';
  let byteCount = 0;
  let limit = 75;

  for (const character of line) {
    const characterBytes = utf8ByteLength(character);
    if (segment && byteCount + characterBytes > limit) {
      segments.push(segment);
      segment = '';
      byteCount = 0;
      // A continuation line's leading space counts toward its 75-octet limit.
      limit = 74;
    }
    segment += character;
    byteCount += characterBytes;
  }

  segments.push(segment);
  return segments.join('\r\n ');
}

export function createVCard(contact: VCardContact): string {
  const nameParts = contact.name.trim().split(/\s+/).filter(Boolean);
  const hasFamilyName = nameParts.length > 1;
  const familyName = hasFamilyName ? nameParts[nameParts.length - 1] : '';
  const givenName = hasFamilyName
    ? nameParts.slice(0, -1).join(' ')
    : nameParts[0] ?? '';
  const city = contact.city.trim();

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(familyName)};${escapeText(givenName)};;;`,
    `FN:${escapeText(contact.name.trim())}`,
    `TITLE:${escapeText(contact.role.trim())}`,
    `EMAIL:${escapeText(contact.email.trim())}`,
    `URL:${sanitizeUri(contact.website)}`,
  ];

  if (city) {
    // ADR fields are PO box, extended, street, locality, region, postal code, country.
    lines.push(`ADR;TYPE=WORK:;;;${escapeText(city)};;;`);
  }

  lines.push(
    `NOTE:${escapeText(contact.handle.trim())}`,
    `REV:${new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
    'END:VCARD',
  );

  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}

export function downloadVCard(contact: VCardContact): void {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return;
  }

  const blob = new Blob([createVCard(contact)], {
    type: 'text/vcard;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = objectUrl;
  const filename = contact.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'contact';
  anchor.download = `${filename}.vcf`;
  anchor.style.display = 'none';

  try {
    document.body.appendChild(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  }
}
