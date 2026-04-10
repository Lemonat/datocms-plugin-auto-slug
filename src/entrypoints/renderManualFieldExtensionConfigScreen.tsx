import { useCallback, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { RenderManualFieldExtensionConfigScreenCtx } from 'datocms-plugin-sdk';
import { Button, Canvas, Form, TextareaField } from 'datocms-react-ui';
import {
  DEFAULT_EXTENSION_PARAMETERS,
  FIELD_EXTENSION_ID,
} from '../utils/config';

let root: Root | null = null;

function mergeInitialParameters(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  return { ...DEFAULT_EXTENSION_PARAMETERS, ...raw };
}

type ConfigScreenProps = {
  ctx: RenderManualFieldExtensionConfigScreenCtx;
};

function ExtensionConfigScreen({ ctx }: ConfigScreenProps) {
  const [text, setText] = useState(() =>
    JSON.stringify(mergeInitialParameters(ctx.parameters), null, 2),
  );

  const errors = ctx.errors as Record<string, string | undefined>;

  const applyParsed = useCallback(
    (raw: Record<string, unknown>) => {
      void ctx.setParameters(raw);
    },
    [ctx],
  );

  const onChange = useCallback(
    (newValue: string) => {
      setText(newValue);
      try {
        const parsed = JSON.parse(newValue) as Record<string, unknown>;
        applyParsed(parsed);
      } catch {
        // Keep typing invalid JSON locally; DatoCMS validation runs on save.
      }
    },
    [applyParsed],
  );

  const loadDefaults = useCallback(() => {
    const next = JSON.stringify(DEFAULT_EXTENSION_PARAMETERS, null, 2);
    setText(next);
    void ctx.setParameters({ ...DEFAULT_EXTENSION_PARAMETERS });
  }, [ctx]);

  return (
    <Canvas ctx={ctx}>
      <Form>
        <TextareaField
          id="extension-parameters-json"
          name="json"
          label="Extension parameters (JSON)"
          hint="Edit the JSON object. Invalid values are highlighted when you save the field."
          value={text}
          onChange={onChange}
          error={errors.json}
          textareaInputProps={{ monospaced: true, rows: 18 }}
        />
        <div style={{ marginTop: 'var(--spacing-m)' }}>
          <Button type="button" buttonType="muted" onClick={loadDefaults}>
            Load defaults
          </Button>
        </div>
      </Form>
    </Canvas>
  );
}

export function renderManualFieldExtensionConfigScreen(
  fieldExtensionId: string,
  ctx: RenderManualFieldExtensionConfigScreenCtx,
): void {
  if (fieldExtensionId !== FIELD_EXTENSION_ID) {
    return;
  }

  const container = document.getElementById('root');
  if (!container) {
    return;
  }

  if (!root) {
    root = createRoot(container);
  }

  root.render(<ExtensionConfigScreen ctx={ctx} />);
}
