export interface WhatsAppMessageFields {
  categoryName?: string | null;
  modelName?: string | null;
  referenceCode?: string | null;
  materialName?: string | null;
  colourName?: string | null;
  configurationSummary?: string | null;
  canonicalProductUrl?: string | null;
  customerMessage?: string | null;
}

export interface WhatsAppLinkOutput {
  whatsappUrl: string | null;
  previewMessage: string;
}

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeSingleLine(value: string | null | undefined, maxLen = 200): string | null {
  if (!value) return null;
  const cleaned = value.replace(CONTROL_CHARS_RE, '').replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned.slice(0, maxLen) : null;
}

export function sanitizeMultiLine(value: string | null | undefined, maxLen = 1000): string | null {
  if (!value) return null;
  const cleaned = value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(CONTROL_CHARS_RE, '')
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, maxLen) : null;
}

/** E.164 international phone numbers carry 8–15 digits including country code. */
export function normalizeWhatsAppNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function buildCanonicalProductUrl(
  publicSiteUrl: string,
  productPath: string | null | undefined,
): string | null {
  if (!productPath) return null;
  const trimmed = productPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return null;
  }
  try {
    const base = new URL(publicSiteUrl);
    const resolved = new URL(trimmed, base);
    if (resolved.origin !== base.origin) return null;
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

export function buildWhatsAppEnquiry(
  rawBusinessNumber: string | null | undefined,
  fields: WhatsAppMessageFields,
): WhatsAppLinkOutput {
  const lines: string[] = [
    'Hello Sri Kumaran Furn and Sofas,',
    'I would like to enquire about a sofa configuration:',
  ];

  const bullets: Array<[string, string | null]> = [
    ['Category', sanitizeSingleLine(fields.categoryName, 120)],
    ['Model', sanitizeSingleLine(fields.modelName, 160)],
    ['Reference ID', sanitizeSingleLine(fields.referenceCode, 64)],
    ['Material', sanitizeSingleLine(fields.materialName, 120)],
    ['Colour', sanitizeSingleLine(fields.colourName, 120)],
    ['Configuration', sanitizeSingleLine(fields.configurationSummary, 300)],
    ['Link', sanitizeSingleLine(fields.canonicalProductUrl, 500)],
    ['Note', sanitizeMultiLine(fields.customerMessage, 1000)],
  ];

  const populated = bullets.filter(([, value]) => value !== null);
  if (populated.length > 0) {
    lines.push('');
    for (const [label, value] of populated) {
      lines.push(`• ${label}: ${value}`);
    }
  }

  const previewMessage = lines.join('\n');
  const digits = normalizeWhatsAppNumber(rawBusinessNumber);
  if (!digits) {
    return { whatsappUrl: null, previewMessage };
  }

  return {
    whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(previewMessage)}`,
    previewMessage,
  };
}
