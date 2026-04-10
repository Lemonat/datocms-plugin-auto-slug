# DatoCMS Auto Slug (field extension)

A **DatoCMS field extension** that generates and maintains URL-friendly slugs from one or more source fields on the same record. Built with **React**, **TypeScript**, **Vite**, the **DatoCMS Plugin SDK**, and **datocms-react-ui**.

## What it does

When you attach this extension to a **string** or **slug** field, it:

- Reads values from configurable source fields (for example `title` and `gram`).
- Combines them with a configurable separator, optional prefix/suffix, and slugifies the result (including **Turkish** character handling by default).
- Writes the result into the field that hosts the extension.
- Supports **smart** updates (auto vs manual override), **always sync**, or **fill only when empty**.

## Main features

- **Configurable source fields** — ordered list of field API keys.
- **Separator, prefix, suffix** — control how segments are joined before slugification.
- **Update modes** — `smart`, `always`, `fill_if_empty`.
- **Turkish-aware transliteration** — default maps `ı`, `İ`, `ş`, `Ş`, `ğ`, `Ğ`, `ü`, `Ü`, `ö`, `Ö`, `ç`, `Ç` to ASCII-friendly slug characters.
- **Localized fields** — matches the [Plugin SDK form shape](https://www.datocms.com/docs/plugin-sdk/working-with-form-values): values are usually `formValues[apiKey]` as `{ "en": "...", "it": "..." }` (not only a flat `title.en` key). The plugin reads the **active locale** (`ctx.locale`) from that map and writes localized slug/string fields with `setFieldValue(\`${apiKey}.${locale}\`, value)`.
- **Manual override detection** — compares the current slug to the live computed value and tracks the previous computed value to handle “stale auto” after source changes (see *Limitations*).
- **Preview / helper text** — optional read-only preview of the generated slug and source list.
- **Regenerate** — button next to the slug input that writes the current computed slug from source fields (see *Regenerate button* below).
- **Per-field JSON configuration** in the DatoCMS UI, with validation on save.

## Installation (DatoCMS project)

1. Run `npm install` and `npm run build` in this repository.
2. Upload the `dist/` folder to a **public HTTPS URL** (for example S3, Netlify, or GitHub Pages), or serve it during development (see below).
3. In DatoCMS: **Settings → Plugins → Private plugin** → add the **Entry point URL** (for example `https://your-host/auto-slug/index.html`).
4. Open a model → **slug** or **string** field → **Presentation** → add the **Auto slug** editor extension and configure parameters (JSON).

## Development

```bash
npm install
npm run dev
```

Vite serves the app (default `http://localhost:5173`). For DatoCMS to load the plugin, the dev server must be reachable over **HTTPS** in production-like setups; for local testing, use a tunnel (for example [ngrok](https://ngrok.com/)) or your preferred HTTPS reverse proxy, then use that URL as the plugin entry point.

```bash
npm run build
```

Outputs production assets to `dist/`.

## Connecting the local dev server to DatoCMS

1. Start `npm run dev` and expose it with HTTPS (ngrok or similar): e.g. `https://abc123.ngrok.io`.
2. Register a **private plugin** with entry point `https://abc123.ngrok.io` (Vite serves `index.html` at `/`).
3. Open a record and assign the extension to a field. The iframe loads your local bundle.

If the plugin does not appear, check the browser console inside the iframe and confirm the URL is HTTPS and CORS/network policies allow DatoCMS to load it.

## Extension parameters (JSON)

Configure the extension in the field’s extension settings (JSON textarea). Values are merged with **defaults**; unknown keys are ignored by the parser.

### Default configuration

```json
{
  "sourceFields": ["title", "gram"],
  "separator": "-",
  "prefix": "",
  "suffix": "",
  "updateMode": "smart",
  "trimEmptyParts": true,
  "lowercase": true,
  "transliterationMode": "turkish",
  "previewEnabled": true,
  "allowManualEditing": true,
  "debug": false
}
```

### Options

| Option | Type | Description |
|--------|------|-------------|
| `sourceFields` | `string[]` | Ordered API keys of fields on the **same model** used to build the slug. |
| `separator` | `string` | Placed between prefix, each source value, and suffix before slugification (default `"-"`). |
| `prefix` | `string` | Optional static segment before the combined sources. |
| `suffix` | `string` | Optional static segment after the combined sources. |
| `updateMode` | `"smart"` \| `"always"` \| `"fill_if_empty"` | See *Update modes* below. |
| `trimEmptyParts` | `boolean` | If `true`, empty source values are skipped. |
| `lowercase` | `boolean` | Lowercase the slug (default `true`). |
| `transliterationMode` | `"turkish"` \| `"ascii"` \| `"none"` | `turkish` (default) is recommended for Turkish; `ascii` uses NFKD + diacritic stripping; `none` is minimal Latin slug rules. |
| `previewEnabled` | `boolean` | Show preview and “Generated from” helper text. |
| `allowManualEditing` | `boolean` | If `false`, the slug input is read-only (still updated per `updateMode`). |
| `debug` | `boolean` | Logs sync decisions to the browser console (`console.debug`). |

### Update modes

- **`smart`** — Updates when the slug is empty, or when it still matches the **auto-generated** value (including the “stale” case right after a source field changes). If the editor types a **different** value, the plugin treats it as **manual** and stops overwriting until the value matches the computed slug again or you clear it (depending on workflow).
- **`always`** — Keeps the slug equal to the computed value whenever sources change (manual edits are overwritten on the next sync).
- **`fill_if_empty`** — Only writes when the slug field is empty.

### Regenerate button

The **Regenerate** control sits beside the slug input. Clicking it applies the **current** computed slug (from your configured `sourceFields` and other options) to the field, the same value shown in the preview when enabled.

Use it when:

- **`updateMode` is `smart`** and you had manually edited the slug—auto-updates from sources are paused until the slug matches the computed value again; **Regenerate** applies that value immediately and restores the usual automatic behavior for subsequent source changes.
- You want to **refresh** the slug from the latest title (or other sources) without clearing the field by hand.

The button stays available when **`allowManualEditing`** is `false` (read-only input), so editors can still force a sync from sources. It is disabled when the field is disabled in DatoCMS.

## Example configurations

### 1. Title + gram

```json
{
  "sourceFields": ["title", "gram"],
  "separator": "-",
  "updateMode": "smart"
}
```

Example: `title = "Maya"`, `gram = "500"` → slug `maya-500`.

### 2. Brand + title + gram

```json
{
  "sourceFields": ["brand", "title", "gram"],
  "separator": "-",
  "updateMode": "smart"
}
```

### 3. Title only with prefix

```json
{
  "sourceFields": ["title"],
  "prefix": "product",
  "separator": "-",
  "updateMode": "smart"
}
```

Example: `title = "Maya"` → `product-maya` → slugified to `product-maya`.

### 4. Title + variant with custom separator `_`

```json
{
  "sourceFields": ["title", "variant"],
  "separator": "_",
  "updateMode": "smart"
}
```

## Limitations and edge cases

- **No separate “auto vs manual” flag in the API** — DatoCMS does not store plugin-specific metadata on the record. The plugin infers “auto” when the stored slug equals the **current** computed slug, or when it equals the **previous** computed slug while sources have moved (stale auto). If an editor manually enters **exactly** the same string the plugin would generate, it is **indistinguishable** from auto until sources change.
- **Localized content** — Source fields must use the **field API keys** in `sourceFields` (e.g. `title`, `label`). Values are read from the nested per-locale object DatoCMS stores under each key. Cross-locale or mixed rules are not handled automatically; extend `buildSlug` / `readFormFieldValue` if you need custom logic.
- **Blocks and nested paths** — Source fields are resolved as **top-level** form paths (`api_key` or `api_key.locale`). Nested block fields are not supported out of the box.
- **Very dynamic `sourceFields`** — Changing parameters in a way that alters the computed slug may change what counts as “auto”; document that for editors.

## Manual override behavior (how it works)

1. **Computed slug** — Always derived from the current form values and parameters.
2. **Plugin-owned** — The slug equals the computed value, **or** it still matches the last computed value while the computed value has already changed (one update cycle behind).
3. **Manual** — The slug differs in a way that does not match (2); in `smart` mode, the plugin stops overwriting until policy allows (e.g. empty slug, or matching computed again).

Optional future improvement: persist a “manual” flag in `sessionStorage` keyed by record + field id (same browser only).

## Marketplace preparation

- **Icon & screenshots** — Add a square icon and a few screenshots of the editor UI and extension settings.
- **Versioning** — Bump `version` in `package.json` and rebuild `dist/` for each release.
- **Hosting** — Host `dist/` on a stable HTTPS URL (CDN recommended).
- **Documentation** — Link to this README and the DatoCMS [Publishing to Marketplace](https://www.datocms.com/docs/plugin-sdk/publishing-to-marketplace) guide.
- **Permissions** — This plugin does not request extra permissions beyond the usual field extension form access.
