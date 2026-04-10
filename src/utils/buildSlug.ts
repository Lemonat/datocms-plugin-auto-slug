import type { ExtensionParameters } from '../types/plugin';
import { slugify } from './slugify';

function stringifyFormValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return '';
}

function isLocaleMap(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Reads a top-level field from DatoCMS form state.
 *
 * Supports:
 * - Non-localized: `formValues[apiKey]` as a scalar string.
 * - Localized (DatoCMS): `formValues[apiKey]` as `{ [locale]: value }` (see Plugin SDK docs).
 * - Legacy / alternate: `formValues[`${apiKey}.${locale}`]` as a scalar.
 */
export function readFormFieldValue(
  formValues: Record<string, unknown>,
  fieldApiKey: string,
  locale: string,
): unknown {
  const localizedDotKey = `${fieldApiKey}.${locale}`;
  if (Object.prototype.hasOwnProperty.call(formValues, localizedDotKey)) {
    return formValues[localizedDotKey];
  }

  if (Object.prototype.hasOwnProperty.call(formValues, fieldApiKey)) {
    const raw = formValues[fieldApiKey];
    if (isLocaleMap(raw)) {
      if (locale in raw) {
        return raw[locale];
      }
      const keys = Object.keys(raw);
      if (keys.length === 1) {
        return raw[keys[0]];
      }
    }
    return raw;
  }
  return undefined;
}

/**
 * Builds the final slug string from current form values and extension parameters.
 */
export function buildSlug(
  formValues: Record<string, unknown>,
  params: ExtensionParameters,
  locale: string,
): string {
  const sep = params.separator;

  const parts = params.sourceFields.map((key) =>
    stringifyFormValue(readFormFieldValue(formValues, key, locale)),
  );

  const trimmed = params.trimEmptyParts
    ? parts.map((p) => p.trim()).filter((p) => p.length > 0)
    : parts.map((p) => p.trim());

  const segments: string[] = [];
  if (params.prefix.trim().length > 0) {
    segments.push(params.prefix.trim());
  }
  segments.push(...trimmed);
  if (params.suffix.trim().length > 0) {
    segments.push(params.suffix.trim());
  }

  const combined = segments.join(sep);

  return slugify(combined, {
    separator: sep,
    lowercase: params.lowercase,
    transliterationMode: params.transliterationMode,
  });
}
