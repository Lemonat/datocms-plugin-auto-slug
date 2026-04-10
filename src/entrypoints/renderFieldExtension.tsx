import { createRoot, type Root } from 'react-dom/client';
import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import { Canvas, FieldError } from 'datocms-react-ui';
import { SlugFieldEditor } from '../components/SlugFieldEditor';
import { FIELD_EXTENSION_ID, parseExtensionParameters } from '../utils/config';

let root: Root | null = null;

export function renderFieldExtension(
  fieldExtensionId: string,
  ctx: RenderFieldExtensionCtx,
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

  const parsed = parseExtensionParameters(ctx.parameters);
  if (!parsed.ok) {
    root.render(
      <Canvas ctx={ctx}>
        <FieldError>{parsed.errors.join('\n')}</FieldError>
      </Canvas>,
    );
    return;
  }

  root.render(<SlugFieldEditor ctx={ctx} params={parsed.data} />);
}
