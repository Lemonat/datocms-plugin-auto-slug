import { useEffect, useMemo, useRef } from 'react';
import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import { Canvas, FieldHint, Form, TextField } from 'datocms-react-ui';
import type { ExtensionParameters } from '../types/plugin';
import { buildSlug, readFormFieldValue } from '../utils/buildSlug';
import { isPluginOwnedSlug, shouldSyncSlug } from '../utils/manualOverride';
import { GeneratedSlugPreview } from './GeneratedSlugPreview';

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

  return (
    <Canvas ctx={ctx}>
      <Form>
        <TextField
          id="auto-slug-value"
          name="auto-slug-value"
          label={ctx.field.attributes.label}
          hint={
            <>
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
            </>
          }
          value={currentSlug}
          onChange={onChange}
          textInputProps={{
            readOnly: !params.allowManualEditing,
            disabled: ctx.disabled,
            monospaced: true,
          }}
        />
        {!params.previewEnabled && params.sourceFields.length > 0 && (
          <FieldHint>
            Sources: {params.sourceFields.join(` ${params.separator} `)}
          </FieldHint>
        )}
      </Form>
    </Canvas>
  );
}
