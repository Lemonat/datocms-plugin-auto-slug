import type { ExtensionParameters } from '../types/plugin';

/**
 * Whether the slug value is still owned by the auto generator (smart / fill_if_empty).
 *
 * - If it equals the live `computedSlug`, editors have not diverged (or reload matched).
 * - If sources just changed but the form has not received the new slug yet, `currentSlug`
 *   still matches `previousComputedSlug` while `computedSlug` moved — treat as auto (stale).
 */
export function isPluginOwnedSlug(args: {
  currentSlug: string;
  computedSlug: string;
  previousComputedSlug: string | null;
}): boolean {
  const { currentSlug, computedSlug, previousComputedSlug } = args;
  if (currentSlug === computedSlug) {
    return true;
  }
  if (
    previousComputedSlug !== null &&
    currentSlug === previousComputedSlug &&
    computedSlug !== previousComputedSlug
  ) {
    return true;
  }
  return false;
}

export function shouldSyncSlug(args: {
  params: ExtensionParameters;
  currentSlug: string;
  computedSlug: string;
  previousComputedSlug: string | null;
}): boolean {
  const { params, currentSlug, computedSlug, previousComputedSlug } = args;
  const empty = currentSlug.trim().length === 0;

  if (params.updateMode === 'always') {
    return currentSlug !== computedSlug;
  }

  if (params.updateMode === 'fill_if_empty') {
    return empty && computedSlug.length > 0;
  }

  // smart
  if (empty && computedSlug.length > 0) {
    return true;
  }

  const owned = isPluginOwnedSlug({
    currentSlug,
    computedSlug,
    previousComputedSlug,
  });

  return owned && currentSlug !== computedSlug;
}
