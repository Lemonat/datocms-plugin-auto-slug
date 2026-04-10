import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import {
  Button,
  Canvas,
  FieldHint,
  Form,
  FormLabel,
  TextInput,
} from 'datocms-react-ui';
import type { ExtensionParameters } from '../types/plugin';
import { buildSlug, readFormFieldValue } from '../utils/buildSlug';
import { isPluginOwnedSlug, shouldSyncSlug } from '../utils/manualOverride';
import { GeneratedSlugPreview } from './GeneratedSlugPreview';

const SLUG_INPUT_ID = 'auto-slug-value';

function stringifySlugPart(value: unknown): string {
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

type Props = {
  ctx: RenderFieldExtensionCtx;
  params: ExtensionParameters;
};

export function SlugFieldEditor({ ctx, params }: Props) {
  const prevComputedRef = useRef<string | null>(null);

  const valueWritePath = useMemo(() => {
    const { localized, api_key } = ctx.field.attributes;
    if (localized) {
      return `${api_key}.${ctx.locale}`;
    }
    return ctx.fieldPath;
  }, [ctx.field.attributes.localized, ctx.field.attributes.api_key, ctx.locale, ctx.fieldPath]);

  const computed = useMemo(
    () => buildSlug(ctx.formValues, params, ctx.locale),
    [ctx.formValues, ctx.locale, params],
  );

  const currentSlug = stringifySlugPart(
    readFormFieldValue(ctx.formValues, ctx.field.attributes.api_key, ctx.locale),
  );

  const watchSnapshot = useMemo(() => {
    const keys = new Set<string>();
    keys.add(valueWritePath);
    keys.add(ctx.field.attributes.api_key);
    for (const k of params.sourceFields) {
      keys.add(k);
      keys.add(`${k}.${ctx.locale}`);
    }
    const snapshot: Record<string, unknown> = {};
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(ctx.formValues, key)) {
        snapshot[key] = ctx.formValues[key];
      }
    }
    return JSON.stringify(snapshot);
  }, [ctx.formValues, valueWritePath, ctx.field.attributes.api_key, ctx.locale, params.sourceFields]);

  useEffect(() => {
    if (ctx.disabled) {
      return;
    }

    const should = shouldSyncSlug({
      params,
      currentSlug,
      computedSlug: computed,
      previousComputedSlug: prevComputedRef.current,
    });

    if (params.debug) {
      console.debug('[datocms-plugin-auto-slug]', {
        valueWritePath,
        currentSlug,
        computed,
        previousComputed: prevComputedRef.current,
        shouldSync: should,
        updateMode: params.updateMode,
      });
    }

    if (should) {
      void ctx.setFieldValue(valueWritePath, computed);
    }

    prevComputedRef.current = computed;
  }, [
    ctx.disabled,
    ctx.setFieldValue,
    valueWritePath,
    params,
    computed,
    currentSlug,
    watchSnapshot,
  ]);

  const pluginOwned = isPluginOwnedSlug({
    currentSlug,
    computedSlug: computed,
    previousComputedSlug: prevComputedRef.current,
  });

  const isManualInSmart =
    params.updateMode === 'smart' && !pluginOwned && currentSlug.trim().length > 0;

  const hintLines: string[] = [];
  if (params.updateMode === 'always') {
    hintLines.push('Slug is always kept in sync with the configured source fields.');
  } else if (params.updateMode === 'fill_if_empty') {
    hintLines.push('The slug is only generated when this field is empty.');
  } else if (isManualInSmart) {
    hintLines.push(
      'This slug has been manually edited and will no longer auto-update when sources change.',
    );
  } else if (pluginOwned) {
    hintLines.push('Slug is generated automatically from the configured source fields.');
  }

  const onChange = (newValue: string) => {
    void ctx.setFieldValue(valueWritePath, newValue);
  };

  const onRegenerate = useCallback(() => {
    void ctx.setFieldValue(valueWritePath, computed);
  }, [ctx.setFieldValue, valueWritePath, computed]);

  const showPrimaryHint = hintLines.length > 0 || params.previewEnabled;

  return (
    <Canvas ctx={ctx}>
      <Form>
        <FormLabel htmlFor={SLUG_INPUT_ID}>{ctx.field.attributes.label}</FormLabel>
        <div
          style={{
            display: 'flex',
            gap: 'var(--spacing-s)',
            alignItems: 'center',
            marginBottom: 'var(--spacing-s)',
          }}
        >
          <TextInput
            id={SLUG_INPUT_ID}
            name="auto-slug-value"
            type="text"
            value={currentSlug}
            onChange={onChange}
            monospaced
            disabled={ctx.disabled}
            readOnly={!params.allowManualEditing}
            style={{ flex: 1, minWidth: 0 }}
          />
          <Button
            type="button"
            buttonType="muted"
            buttonSize="s"
            disabled={ctx.disabled}
            onClick={onRegenerate}
            aria-label="Regenerate slug from source fields"
          >
            Regenerate
          </Button>
        </div>
        {showPrimaryHint && (
          <FieldHint>
            {hintLines.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
            {params.previewEnabled && (
              <GeneratedSlugPreview
                sourceLabels={params.sourceFields}
                separator={params.separator}
                computedSlug={computed}
              />
            )}
          </FieldHint>
        )}
        {!params.previewEnabled && params.sourceFields.length > 0 && (
          <FieldHint>
            Sources: {params.sourceFields.join(` ${params.separator} `)}
          </FieldHint>
        )}
      </Form>
    </Canvas>
  );
}
