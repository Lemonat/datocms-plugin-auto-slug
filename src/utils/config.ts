import { z } from 'zod';
import type { ExtensionParameters } from '../types/plugin';

export const FIELD_EXTENSION_ID = 'autoSlug' as const;

export const DEFAULT_EXTENSION_PARAMETERS: ExtensionParameters = {
  sourceFields: ['title', 'gram'],
  separator: '-',
  prefix: '',
  suffix: '',
  updateMode: 'smart',
  trimEmptyParts: true,
  lowercase: true,
  transliterationMode: 'turkish',
  previewEnabled: true,
  allowManualEditing: true,
  debug: false,
};

const schema = z.object({
  sourceFields: z.array(z.string().min(1)).min(1, 'At least one source field is required'),
  separator: z.string(),
  prefix: z.string(),
  suffix: z.string(),
  updateMode: z.enum(['smart', 'always', 'fill_if_empty']),
  trimEmptyParts: z.boolean(),
  lowercase: z.boolean(),
  transliterationMode: z.enum(['turkish', 'ascii', 'none']),
  previewEnabled: z.boolean(),
  allowManualEditing: z.boolean(),
  debug: z.boolean(),
});

function mergeDefaults(raw: Record<string, unknown>): Record<string, unknown> {
  return { ...DEFAULT_EXTENSION_PARAMETERS, ...raw };
}

export function parseExtensionParameters(
  raw: Record<string, unknown> | undefined | null,
): { ok: true; data: ExtensionParameters } | { ok: false; errors: string[] } {
  const merged = mergeDefaults(raw ?? {});
  const parsed = schema.safeParse(merged);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.errors.map(
        (e) => `${e.path.join('.') || 'parameters'}: ${e.message}`,
      ),
    };
  }
  return { ok: true, data: parsed.data };
}

/**
 * Validates parameters for the manual extension config modal (field-level errors).
 */
export function validateExtensionParametersRecord(
  raw: Record<string, unknown>,
): Record<string, string> {
  const result = parseExtensionParameters(raw);
  if (result.ok) {
    return {};
  }
  return { json: result.errors.join('\n') };
}
