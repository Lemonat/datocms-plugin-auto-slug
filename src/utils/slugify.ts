import type { TransliterationMode } from '../types/plugin';

export type SlugifyOptions = {
  separator: string;
  lowercase: boolean;
  transliterationMode: TransliterationMode;
};

/**
 * Turkish-aware ASCII folding (ı, İ, ş, ğ, ü, ö, ç, etc.).
 */
function turkishToAsciiFold(input: string): string {
  const lower = input.toLocaleLowerCase('tr-TR');
  const map: Record<string, string> = {
    ı: 'i',
    i: 'i',
    ş: 's',
    ğ: 'g',
    ü: 'u',
    ö: 'o',
    ç: 'c',
  };
  return [...lower]
    .map((ch) => map[ch] ?? ch)
    .join('');
}

function stripDiacritics(input: string): string {
  return input.normalize('NFD').replace(/\p{M}/gu, '');
}

function collapseSeparators(text: string, sep: string): string {
  const escapedSep = sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text
    .replace(new RegExp(`${escapedSep}+`, 'g'), sep)
    .replace(new RegExp(`^${escapedSep}+|${escapedSep}+$`, 'g'), '');
}

/**
 * Produces a URL-safe slug from arbitrary user text.
 */
export function slugify(raw: string, options: SlugifyOptions): string {
  const sep = options.separator || '-';
  let text = raw.normalize('NFKC').trim();

  if (options.transliterationMode === 'turkish') {
    text = turkishToAsciiFold(text);
  } else if (options.transliterationMode === 'ascii') {
    text = stripDiacritics(text);
    if (options.lowercase) {
      text = text.toLowerCase();
    }
  } else {
    if (options.lowercase) {
      text = text.toLowerCase();
    }
  }

  text = text.replace(/[^a-zA-Z0-9]+/g, sep);

  return collapseSeparators(text, sep);
}
