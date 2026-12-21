# Authoring a Marmot element

Read the design guidelines first (`apps/storybook/src/foundations/guidelines.md`, quoted on the Foundations pages), then the rules below. Build properly: semantic markup, ARIA, keyboard, form association.

## Files

```
packages/elements/src/components/<name>/
  class.ts            the element class (no customElements.define here)
  define.ts           define('mm-<name>', Class); export { Class }
  <name>.stories.ts   every state, both themes, React and Svelte usage, keyboard tests
```

`<name>` is kebab-case without the `mm-` prefix (`text-field`, `data-table`). The public entry is `@marmotdata/elements/<name>.js`. A folder may define several related tags (for example `tabs` defines `mm-tabs`, `mm-tab` and `mm-tab-panel`); `define.ts` defines all of them.

Copy `packages/elements/src/components/button/` as the reference.

## Class rules

- `export class MmThing extends LitElement` (or `MmFormControl` from `../../core/form-control.js` for inputs). Lit standard decorators with `accessor`: `@property({ reflect: true }) accessor variant = 'x';`.
- JSDoc on the class: one-paragraph description in the guidelines' voice, then `@tagname mm-thing`, `@summary`, `@slot`, `@csspart`, `@cssprop`, and `@fires mm-change - {detail type} description` for every event. The Custom Elements Manifest is generated from this, and React wrappers, Svelte types and Storybook docs come from the manifest.
- `static override styles = [base, css\`...\`]` with `base` from `../../core/styles.js`.
- `declare global { interface HTMLElementTagNameMap { 'mm-thing': MmThing } }` at the end of class.ts.
- Import other elements you render by their define module, e.g. `import '../icon-shim.js'` is not needed: `import '@marmotdata/icons/define.js'` for `mm-icon`, `import '../button/define.js'` for `mm-button`.
- Use `override` on overridden members (TS `noImplicitOverride`). TypeScript is strict with `noUncheckedIndexedAccess`.

## Styling rules (non-negotiable)

- **Only tokens.** Never write a hex, rgb or named colour. Colours are `var(--mm-*)`; type is `font: var(--text-<style>)` plus `letter-spacing: var(--tracking-<style>)` where non-zero; spacing `var(--space-N)`; radius `var(--radius-sm|md|lg|full)`; shadow `var(--shadow-float|dialog)`; heights `var(--mm-control)` (density-aware, 36/30px), `var(--control-h-sm)`, rows `var(--mm-row)` (density-aware, 40/36px); menu rows `var(--mm-menu-row)`; z-index `var(--mm-z-*)`. If you need a value that does not exist, use the nearest token and note it in your report.
- Radius by role: 4 controls/inputs/tags/keycaps, 6 panels/buttons/menus/cards, 10 dialogs/palette, full only for avatars, status pills, filter pills.
- Burnt sienna (`--mm-primary*`) only for the primary button, links, active tab underline and brand. Never a status, never a large fill, never shifted towards red, at most once per row. Selection uses the neutral `--mm-selected`.
- Selection and current items use `--mm-selected` (a neutral ink mix, never the red tint) with ink text. Tertiary text inside a selected item switches to `--mm-text-2` (Peat contrast). Chrome surfaces (sidebar, top bar, blade) use `--mm-chrome`, not `--mm-sunken`.
- The logo is `<mm-logo>` (the wordmark, or `variant="monogram"` for its "M"); there is no pictorial mark. Outside components, use the files in `@marmotdata/tokens/logos/` (`marmot-wordmark.svg`, `marmot-monogram.svg` and their `-light` versions for dark surfaces); the favicon set (`@marmotdata/tokens/favicon/`: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) is drawn from the monogram. Home-screen icons are the one place the monogram sits on a paper square, because the platform requires an opaque icon. Contour drawings are only ever a faint background field, never an illustration or icon.
- Captions on raised layers (menus, popovers, dialogs) use `--mm-text-2`, not `--mm-text-3`.
- Focus ring: `base` already gives `:focus-visible` 2px ink outline, 2px offset. Apply it to the inner focusable part. Never burnt sienna.
- Motion: only `transform`, `opacity` and colours; durations `var(--mm-dur-press|menu|dialog)` with `var(--mm-ease)`. Never `transition: all`. No hover lift. Overlays opened from the keyboard appear instantly (`openedFromKeyboard()` from `core/floating.js`). Live pulse only for genuinely running things. Respect reduced motion (the duration tokens go to 0; stop any loop with `@media (prefers-reduced-motion: reduce)` and `:host-context` is not allowed, so also check `prefersReducedMotion()` in JS for loops).
- Mono only for machine strings (IDs, MRNs, SQL, types, timestamps, keys). There is no uppercase text. Labels and headers are sentence case `--text-label` in `--mm-text-2`.
- Numbers: `font-variant-numeric: tabular-nums`, right-aligned in tables.
- Use logical properties (`margin-inline-start`, `inset-inline-end`, `padding-inline`) so RTL works.
- No cards in cards, no tinted icon circles, no coloured stripes, no gradients, no glass, no emoji, no sparkles, no "→" on buttons. No sentences in buttons: a button label is a few words. A sentence a person can choose is `mm-suggestion`.
- Statuses always pair colour with a word, icon or shape.
- Touch: interactive targets at least 24×24px; inputs 16px font under `@media (pointer: coarse)`.

## Typography and density

Feedback: the UI was too busy and looked like too many fonts, mostly from overusing mono, the uppercase readout (now removed) and the display styles. These rules make it calmer.

**Two families, three roles, each with one job.**
- Display (`--text-display-*`, Geist at 600): the page title in `mm-page-header`, KPI values, and marketing heroes. Nothing else. Section and panel headings use `--text-heading` / `--text-heading-sm` / `--text-panel-title` (text face).
- Text (Geist): everything else, including numbers, timestamps, counts, durations, asset and table names in lists, owners, statuses, breadcrumbs and chart labels. Numbers use `font-variant-numeric: tabular-nums` so they still align.
- Mono (`--text-mono*`, Geist Mono): only text a person would copy or compare character by character. That means SQL, code, logs, JSON and YAML, the code editor, code samples, and the MRN shown once in the asset page header. Inside schema, diff and metadata viewers, column names, types and raw keys may stay mono. ID or key columns in tables (an API key prefix, a run ID) may be mono. Keycaps keep `--text-keycap`.
- Never mono: relative or absolute times ("3 minutes ago", "04:12 UTC"), counts and numbers, KPI values, chart axis and end labels, row metadata, kind labels ("Agent", "Table"), breadcrumbs, asset names in sentences or lists, or the asset title.

**No uppercase anywhere.** The uppercase readout and `--text-readout` are removed, and `mm-page-header` has no `readout`. Metadata under a title uses `caption` on `mm-page-header`, or `mm-readout` (always sentence case) in rows, cards, nodes and tiles: the text face in `--mm-text-2`, relative times, and only facts shown nowhere else (for example "1,284 rows · Updated 5 hours ago"). Don't repeat the kind the breadcrumbs give or a count shown on a tab.

**Calm rows and headers.**
- A row has one primary line and at most one quiet secondary line (`--text-caption`, `--mm-text-2`). Extra detail (a SQL preview, a long description) goes behind expand or hover, or into the blade.
- Don't badge the happy path. Show a status pill only when something needs attention (Denied, Failed, Partial, Stale, Expiring). "Allowed", "Succeeded", "Active" and similar are the default and get no pill.
- Kind labels: an agent is shown by its robot avatar, not an "AGENT" or "TEAM" text tag. Drop redundant kind words when an icon already says it.
- Links in lists, tables, rows and cards are ink (`--mm-text`), not underlined, with an underline on hover and focus. Burnt-sienna underlined links are for running prose only. Burnt sienna is then left for the one primary button, the current tab underline and real links in text.
- Page header: one primary button and at most one secondary. Occasional or destructive actions (Copy link, Delete) go into a "More" (`mm-menu-button`, icon `more-horiz`) menu. Actions that are the reason people come to a page are never hidden in "More". Never repeat a sidebar destination as a header button (Home has no "Query data"), and keep create actions on the page that owns them. Each action appears once per screen: not in the header and again in a section, the blade or the More menu. Home leads with "Jump back in" (recently viewed items and saved queries), not creation shortcuts.
- List pages share one layout: the standard `mm-page-header` (title, a one-line description, a single primary action) over content at the full content width. No custom hero, background art or narrow centred column.
- Design lists for hundreds of rows: paginate, search, and filter with dropdowns. Filter pills only for a short fixed set (about six). Search results are one ranked list, never split across sections.
- Modal dialogs only for short decisions and confirmations. Creating opens in place in the finished page's order, without faking system-assigned details. Linking or adding many items: chosen items in their own list, per-row Link/Remove that applies at once (Undo in a toast), never a mixed "untick to remove" checklist.
- Details blades used as previews: logo and name in the heading slot, an "At a glance" description list first, one question per section with a plain heading, identifiers in a `collapsible` "More details" section (never a nested `mm-disclosure`), and next steps as buttons in the `footer` slot instead of `full-view-href`.
- Data table columns: `width` is a preferred size, not a fixed one. Columns share the table in proportion and stop at `minWidth`, and the table scrolls only when the minimums do not fit. Give columns of buttons a `minWidth` equal to their `width` so actions never clip, and leave long text columns (descriptions, emails) without a width so they take the slack.
- A paginated table never scrolls inside itself: give `mm-data-table` `height="auto"` so it shows the whole page at its natural height, with `mm-pagination` below it. A cell that can run long (a schedule, a description) shows its full text on hover and focus with `title`, and its column gets a `minWidth` that fits the usual value.
- Table action columns: at most one visible button per row plus a `more-horiz` menu-button for the rest; size the column for that, with `minWidth` equal to `width`.
- Rules and automations: render the condition in plain words (with the raw query in mono beneath, never alone), list what they add by name, and give each listed rule a visible `mm-switch` for on/off.
- Schemas use `mm-schema-table` (the outline): give `semantic` for everyday types the parser cannot infer (money, currency), `symbols` for enums and `source` for the original Avro or JSON Schema document so the JSON and YAML views show it. With `editable`, handle `mm-field-change` (pass the save to `waitUntil`), `mm-link-term` and `mm-unlink-term` rather than adding field buttons around the outline, and give `glossaryTerms` as `{ id, name, href }` so terms link to the glossary.
- Page headers: owners, tags and links go in the `owners`, `tags` and `links` slots, which render as labelled rows. Subscribe and similar personal toggles are `variant="ghost"` icon buttons with `pressed`. Links are `mm-button size="sm" external` with the link's icon in the `icon` slot (`mm-provider-logo` for a known provider).
- Runs and traces: list + story layout; translate tool calls into plain steps with a timing bar; raw inputs behind a disclosure; tokens and IDs in a collapsible More details.
- Agent conversations: `mm-chat-panel` in `mm-app-shell`'s `assistant` slot, with the `smart-toy` icon in its `icon` slot (never a sparkle) and the composer in `footer`. Each turn is `mm-chat-message` (the agent's Markdown inside `.mm-prose.mm-prose-compact`), each tool call an `mm-chat-step` in plain words with the raw input in its `detail` slot, and every change the agent wants to make an `mm-change-request` that the person approves before anything runs. The app owns state: it sets `state` and `busy` on the request and passes `expires` already formatted. Set `generated` on a message only where the agent's words appear outside its own panel. A chat log is the exception to the scroll-container rule below: `mm-chat-panel` makes its log a Tab stop while it overflows, so a history of plain text can still be scrolled from the keyboard.
- Scroll containers inside a widget (a grid's scroller, a listbox, a scrolling tab list) get `tabindex="-1"`: Firefox makes any scrollable box a Tab stop, which adds an invisible stop before the real one.
- Global search: `mm-top-bar` fires `mm-open-search` (click or ⌘K); the app opens one `mm-command-palette` with `commands`, `recents`, `search` and `search-href` (the Discover URL with `{query}`), so every query ends with "Search the catalog for …". In a single-page app, cancel `mm-search-all` and route with its `href`.
- Public sites (marmotdata.io and its docs, the plugin directory, Marmot Cloud's signed-out pages) all use `mm-site-header`, never their own copy. It spans the full width with its content at the page gutter (`space-8`, `space-4` under 720px) and no centred maximum width, so the wordmark sits in the same place on every site. Mark the section with `current`; a site with its own narrow-screen navigation or colour mode cancels `mm-menu-toggle` or `mm-theme-change` and applies its own.
- Search uses `mm-search-bar` (tokens over the raw query) with `fields` giving everyday labels and known values. Its "Build query" opens `mm-query-builder` in place (groups of all / any / none); set `draft-count` from `mm-draft` for the live count. Never show a second editor for the same query beside it. Operators come from `operatorsFor` (it mirrors the backend parser: `@term` only `=` and wildcard, no comparisons on `@provider`, everything on `@metadata.*`); pass `loadFields` and `loadValues` to use the metadata suggestion endpoints.
- Create pages: no faked header or system-assigned details; small required core with defaults; optional groups behind "+" buttons; `mm-key-value-editor` for metadata, schema columns and links.
- Choice grids: a tile that chooses one of a few options is `mm-radio-group variant="tiles"` (radio semantics and arrow keys); a tile that acts at once (start from a ready-made task, open an asset) is `mm-tile`, with `pressed` for a toggle of its own and `expanded` when it folds detail open. Never hand-roll tile buttons.
- Switch or checkbox: `mm-switch` is for a setting that takes effect the moment it is flipped (a rule on or off, a view toggle such as lineage Structure). `mm-checkbox` is for a choice inside a form that only applies when the form is submitted (what a new source includes, options on a create or edit page). A group of on/off options in a form is a checklist of checkboxes with each description in an (i) tooltip, not a stack of switches with help text.
- A provider logo on a filled button (primary or danger) goes in the `icon` slot with `mono`, so it is drawn in the button's text colour; outlined and ghost buttons keep the full-colour mark.
- A short tag on a tile's title line ("Recommended") goes in `mm-radio`'s or `mm-tile`'s `meta` slot, never inline in the label.
- One "Recommended" per choice group at most. When the best option depends on where Marmot runs or what it can sign in with, pick one by that context; never tag two.
- Tags never squeeze titles. A title wraps only between words, never mid-word; when the title and its tag do not fit on one line, the tag moves onto its own line under the title (`mm-radio` does this). Never set `word-break` or `overflow-wrap: anywhere` on a title.
- The number of tiles drives the grid, not the page: `mm-radio-group variant="tiles"` puts two or three side by side, four in two rows of two and five or more one under another, so no tile sits alone on a row. Don't override its columns per page.
- Tiles in a choice group each get a one-line description of similar length; a tag sits on the title line. Keep titles short and describe what the person does with that option, so the tiles read as a set with no tall tile beside empty ones.
- Form field copy: labels are sentence case and name the value. A description is one short sentence and shows as the field's (i) tooltip, not as help text under it. Never show config keys, environment variables or CLI fallbacks (`branch_max_age_days`, `$GITHUB_TOKEN`) in UI text. A field every plugin shares (Zone, from the plugin SDK) keeps one wording everywhere and is never reworded per plugin.
- Alternatives ("Use a personal access token instead") are a choice (`mm-radio-group variant="tiles"`) or a real secondary action (`mm-button variant="secondary"`, or an `mm-link` to where it happens), never bare text styled as a button, which reads as disabled. The exception is the manual route on a composer page, which is `mm-button variant="text"` in the composer's `footer` slot so it does not compete with the send action.
- Numbered steps: instructions a person follows in order, usually somewhere else first (setting up an existing GitHub App), are `mm-instructions` with an `mm-instruction heading="..."` per step and the fields or copy buttons for that step inside it. Never number by hand with CSS counters or "1." in the text. A multi-page flow that tracks progress is `mm-stepper`; fields filled in any order are a plain stack.
- Numbered setup steps that the page can check (a value entered, a file uploaded) set `state` on each `mm-instruction` so finished steps fold away; steps the page can't check stay stateless.
- Describing work in the person's own words (New task's first screen) is `mm-composer`: one large box under the page's question and one send action (also Ctrl+Enter or ⌘+Enter, as `mm-submit`). Never a plain textarea with a button under it for this. That send action is the only primary on the page, and no other filled or outlined button sits between the composer and the next section.
- The page's question ("What should it take care of?") is the composer's visible label, shown once. The page title stays the only heading above it: no second heading, no line under it explaining how tasks run or what needs approval (say that where it matters), and no lead that repeats the page the person just came from.
- A composer that leads its page (New task's first screen) is left-aligned with the page at the content width, like any other form: no centred hero, no background field and no `elevated` lift. It must never look like a chat: no message bubbles, no avatar, no conversation history.
- The empty box's `placeholder` is one short line on what to say ("Say what to check, when it runs and where the result goes"). No example sentence: the suggestions are the examples. Never detect those parts live as the person types.
- Ideas for what to write are `mm-suggestion` in the composer's `suggestions` slot: a sentence the person could have typed, regular weight, no border, with the logo of the source it uses. Under a composer that leads its page they are `variant="row"`: one quiet list directly under the box and as wide as it, each row the logo, the job without its timing, and the timing as the muted `meta` tag at the end ("Every Monday", "When a schema changes", "When a run fails"), with the whole sentence as `value`. No visible label over them and no border on each row. Three at most, each tied to what is connected and something it can do now (fall back to ideas about the catalogue when nothing is). Choosing one fills the box and focuses it, and never sends. Suggestions never look like buttons: never use `mm-button`, `mm-filter-pill` or `mm-tag` for an idea.
- A job is offered once: never as a suggestion and a ready-made tile, or as a placeholder and a suggestion, on the same page. Use one static `placeholder` when suggestions are shown; rotating `placeholders` are for a composer with none.
- The manual route on a composer page ("Set up manually") is one quiet `mm-button variant="text"` in the composer's `footer` slot, at the start of the bar, with the send action at the end, so the two ways forward sit together. A page with nothing entered yet has no Cancel when a back link or breadcrumb already leaves: Cancel belongs where there is something to discard.
- Ready-made tiles under a composer need at least two to appear, as one grid under one plain heading ("Ready-made tasks"). No group labels inside it: each tile's title says what it is for, and labelled groups of one leave tiles alone on a row.
- A name the person may change where it stands (a draft's name at the top of its review) is `mm-editable-title`: a heading with a small Edit button, renamed in place, never a Name field with a caption below the content. With no name yet its placeholder asks for one ("Name this task"), never "Untitled", and it shows on a dashed line so it reads as something to fill in.
- A summary of the parts of something under review (When it runs, Reads, Changes, Where results go) is a row of summary tiles: `mm-tile label="When it runs" expanded="false"` with the current value as its title. The whole tile opens that part's editor in one panel under the row, headed with the tile's label, one open at a time; Escape or Done closes it and returns focus to the tile. A part that cannot be changed yet is not a tile: show it as static text that says what to do ("Connect a source to let tasks read or change it" with a link to Plugins).
- In-place "Show more" or "Show all 12 runs" is `mm-button variant="text"` with `expanded`; a destination is an `mm-link`.
- Dates and times use `mm-date-field`, `mm-time-field` or `mm-date-time-field` (values in ISO 8601, shown in the reader's locale, `zone="UTC"` when not local time), never a bare native input.
- Logs and long code in drawers and panels use `mm-code-sample wrap`, so nothing hides off the edge; give a `filename` and Copy moves up beside it.
- Code blocks name their language: every `mm-code-sample` sets `language` (`ini`, `yaml`, `json`, `hcl`, `shell`, `sql`, `promql` and so on), so it is highlighted. `text` only for output that has no syntax, such as a log or a bare URL.
- Values to copy use `mm-copy-value`, never a read-only text field (`mm-text-field readonly` with a copy button). A read-only field looks like one to fill in beside real fields; the copy value has a tinted ground, no border and a labelled Copy button. Use `truncate` where space is tight.
- Show each piece of state once: applied filters show once (the search bar tokens where there is a search bar, with the facet sidebar set to `hide-applied`), result counts do not repeat the query, and one value is never edited in two places on screen at the same time.
- Fewer boxes: don't wrap single values in pills, tags or chips just to group them; prefer plain text separated by " · ".

**Attention treatment: when and how.** Things waiting on the viewer (a personal inbox on Home, a "Needs your attention" panel) must be noticed without shouting.
- Use it only for what this person can act on: a decision, a review, a broken connection. Totals and other people's work stay in the default tone.
- The panel is `mm-panel tone="attention"`: an ochre soft head, an ochre icon and the count as an ochre badge (`mm-count tone="attention"`). Set the tone only while it lists something. Empty, it goes back to the default tone with one calm sentence ("Nothing needs you right now").
- One attention panel per page. Never a coloured stripe or left bar, never tinted rows, never burnt sienna.
- Pills follow urgency: `draft` neutral (waiting on its author or someone else), `proposed` and `review-due` ochre (needs a decision from you, or due now), `overdue` and `failed` crimson (late or broken).
- Age goes in the row's secondary line as "Waiting 3 days", not "Waiting since". When overdue, put it in the `secondary` slot as `mm-text variant="caption" tone="danger"` ("Review was due 5 weeks ago").
- Colour is never the only signal: every row keeps its icon and its pill's word, and the badge sits beside a heading that says what it counts.
- Each row links straight to where the person acts, oldest and most urgent first.

**Plain words.** "Manually", not "by hand"; "automatically", not "on its own". Labels match: "Manual", "From rules".

**Truthful copy.** Never imply something is required when it is optional, or that there is one way when there are several ("You need a GitHub App" when a personal access token also works). Say what the option gives instead.

**Labels, not mechanics.** Say what a control does in its label; don't explain the mechanics behind it. A caption earns its place only when the person needs it to choose or to fix something ("Test connection", not "Starts the plugin and lists what it can see…").

**No filler copy.** Every piece of text must do a job for the person using the screen. Cut:
- figure labels and captions ("Figure 1", "An asset record as Marmot keeps it, here a dbt model in PostgreSQL"), "for example" notes, and lines that narrate what the UI is showing;
- helper text that restates the label, explains the obvious ("Click to open"), or describes how the product is built;
- decorative marks with no meaning (crosshairs, registration marks, corner ticks, stray "+" glyphs);
- more than one sentence of description under a heading. One short sentence at most, and none when the heading says it.
- sentences assembled from live data ("One pipeline failed overnight and 37 queries were refused"). They need counting, plural and translation logic for every combination. Keep copy static and put numbers in KPI tiles, counts and pills. A tile's context line is fixed text too ("Last 30 days"), and a second number gets its own tile;
- figures and ranks where a visual says enough ("Top 9%", "988 views" beside a popularity meter). Use the visual alone and keep exact numbers for values people act on.
**Marketing pages are scanned, not read.** No big tables or definition lists for "what you get" or "what is included". Use `.mm-points` (a short heading plus a line of at most about ten words, at most six items) or `.mm-lists` (two short lists side by side). A table only for a true comparison a buyer checks cell by cell (plan limits), with no more than about six rows. No static mock UI (fake log cards, fake records, timings) as hero art: the hero is the headline, one line, the actions and the background field. The public site may go further than the app with grain, contour fields, an ink band and self-playing demos; see "Marketing site" in the guidelines.
Never show the product version, build, hostname, stack or internal names on screens a signed-out person can reach (sign-in, public error pages, status pages). They help an attacker pick an exploit. Versions belong in admin-only settings.
Empty states, errors and confirmations keep their one sentence that says what happened and what to do next. Code comments follow the same rule: say why, briefly, never restate the code.

## Behaviour rules

- Events: `emit(this, 'mm-change', detail)` from `../../core/events.js`. Prefix `mm-`, bubbling and composed. Document with `@fires`. Also let native `input`/`change` bubble where a native control is inside, or re-dispatch them, so Svelte `bind:` style code works. Don't time `mm-change` by the native `change` event alone: browsers fire it at different moments (WebKit fires it for date and time inputs only on blur). Emit `mm-change` when a value is committed, from whichever native event first shows it, and skip it when the value is the one last emitted, so each commit fires once in every browser.
- Form controls extend `MmFormControl`: call `this.setFormValue(...)` on every value change, `this.setValidity(...)` after validation (anchor element marked `data-anchor`), implement `formResetCallback()`. Expose `value` as a property and reflect `name`, `disabled`, `required`.
- Announce changes that happen without a page load (results, suggestions, items added or removed) through a visually hidden `role="status"` region. After adding an item, focus it; after removing one, focus the next item or the add control.
- Keyboard: follow the WAI-ARIA Authoring Practices pattern for the widget (links in the class JSDoc). Use `rovingKeydown` from `core/roving.js` for composite widgets. RTL flips horizontal arrows (`isRtl(this)`).
- Overlays: native `popover` attribute (`popover="auto"` for light-dismiss) or `<dialog>`, positioned with `float()` from `core/floating.js`. Return focus to the trigger on close. Trap focus in modal dialogs (native `<dialog>.showModal()` does this).
- Strings: any built-in text goes through `t('key')` from `core/strings.js`; add keys to `defaultStrings` if needed and list them in your report (do not edit strings.ts yourself if another worker might; put new keys in your report and use a local fallback `t('key' as never) ?? 'Text'` only if missing).
- Platform shortcuts: `formatShortcut('mod+k')` and `modKey()` from `core/platform.js`.
- Loading: `DelayedVisibility` from `core/delayed.js` (200ms delay, 400ms minimum).
- SSR: render must not touch `window`, `document` or measure in `render()` or the constructor. Do that in `firstUpdated`/`connectedCallback` guarded by `typeof window`.

## Stories

- Title `Components/<Group>/<Name>` with groups: Foundations, Actions, Forms, Status, Navigation, Layout, Overlays, Data, Data visualisation, Lineage, Query, Docs and marketing.
- `component: 'mm-thing'` so controls come from the manifest.
- `parameters.usage = { html, react, svelte }` (React imports `{ MmThing } from '@marmotdata/react'`, Svelte uses the element directly with `onmm-change={...}` and imports `@marmotdata/elements/<name>.js`).
- One story per state that applies: Default, Hover (`parameters: { pseudo: { hover: true } }`), Focus, Active (`pseudo: { active: true }`), Disabled, Loading, Empty, Error, Overflowing content, Long identifiers, Right to left (`parameters: { dir: 'rtl' }`), Both themes (`themes(...)` from `apps/storybook/src/support/themes.ts`).
- Realistic data only: `orders_daily`, `customers_dim`, `shop.orders.v2`, `mrn://postgresql/table/shop.public.orders`, 1,284,019 rows, owners like "Analytics Engineering", "Data Platform", people like "Jane Doe", agents like "support-triage-agent". Never lorem ipsum or Acme. Agents use neutral names ("support-triage-agent", "cli-agent") and `provider="agent"`, never a real vendor's product. British English, sentence case, no em dashes.
- Keyboard interaction tests in `play` for every interactive element, using `tab`, `press`, `click`, `deepActive` from `apps/storybook/src/support/keys.ts` (real key events under Vitest) and `expect`, `fn` from `storybook/test`. Test the full keyboard model (arrows, Home/End, Enter/Space, Escape, typeahead where specified) and form submission for form controls.
- Stories must pass axe (`a11y.test: 'error'`): label every control.

## Checking your work

From `apps/storybook`:

```
node_modules/.bin/vitest run --project=storybook ../../packages/elements/src/components/<name>
```

Storybook and Vitest run the packages from source, so no build is needed. Typecheck the package with `../../node_modules/.bin/tsc -p ../../packages/elements/tsconfig.build.json --noEmit`.

Before you finish, run the "Before you ship a screen" checklist (Foundations / Design philosophy) on your component and report the result.
