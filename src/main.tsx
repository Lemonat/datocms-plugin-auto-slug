import { connect } from 'datocms-plugin-sdk';
import 'datocms-react-ui/styles.css';
import { renderFieldExtension } from './entrypoints/renderFieldExtension';
import { renderManualFieldExtensionConfigScreen } from './entrypoints/renderManualFieldExtensionConfigScreen';
import {
  FIELD_EXTENSION_ID,
  validateExtensionParametersRecord,
} from './utils/config';

connect({
  manualFieldExtensions() {
    return [
      {
        id: FIELD_EXTENSION_ID,
        name: 'Auto slug',
        type: 'editor',
        fieldTypes: ['string', 'slug'],
        configurable: true,
      },
    ];
  },

  renderFieldExtension(fieldExtensionId, ctx) {
    renderFieldExtension(fieldExtensionId, ctx);
  },

  renderManualFieldExtensionConfigScreen(fieldExtensionId, ctx) {
    renderManualFieldExtensionConfigScreen(fieldExtensionId, ctx);
  },

  validateManualFieldExtensionParameters(fieldExtensionId, parameters) {
    if (fieldExtensionId !== FIELD_EXTENSION_ID) {
      return {};
    }
    return validateExtensionParametersRecord(parameters);
  },
});
