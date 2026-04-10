type Props = {
  sourceLabels: string[];
  separator: string;
  computedSlug: string;
};

/**
 * Read-only helper line showing how the slug is composed from configured sources.
 */
export function GeneratedSlugPreview({ sourceLabels, separator, computedSlug }: Props) {
  const summary =
    sourceLabels.length > 0
      ? sourceLabels.join(` ${separator} `)
      : '(no source fields configured)';

  return (
    <div style={{ fontSize: 12, opacity: 0.85, marginTop: 6 }}>
      <div>
        <strong>Generated from:</strong> {summary}
      </div>
      <div style={{ marginTop: 4 }}>
        <strong>Preview:</strong> <code>{computedSlug || '—'}</code>
      </div>
    </div>
  );
}
