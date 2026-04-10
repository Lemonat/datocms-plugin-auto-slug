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

/**
 * Reads a top-level field from DatoCMS form state.
 * Localized fields use `apiKey.locale`; non-localized fields use `apiKey`.
 */
export function readFormFieldValue(
  formValues: Record<string, unknown>,
  fieldApiKey: string,
  locale: string,
): unknown {
  const localizedKey = `${fieldApiKey}.${locale}`;
  if (Object.prototype.hasOwnProperty.call(formValues, localizedKey)) {
    return formValues[localizedKey];
  }
  if (Object.prototype.hasOwnProperty.call(formValues, fieldApiKey)) {
    return formValues[fieldApiKey];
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
