export type UpdateMode = 'smart' | 'always' | 'fill_if_empty';

export type TransliterationMode = 'turkish' | 'ascii' | 'none';

/**
 * Per-field extension parameters (stored on the field extension in DatoCMS).
 */
export type ExtensionParameters = {
  sourceFields: string[];
  separator: string;
  prefix: string;
  suffix: string;
  updateMode: UpdateMode;
  trimEmptyParts: boolean;
  lowercase: boolean;
  transliterationMode: TransliterationMode;
  previewEnabled: boolean;
  allowManualEditing: boolean;
  debug: boolean;
};

export type ParsedParametersResult =
  | { ok: true; data: ExtensionParameters }
  | { ok: false; errors: string[] };
