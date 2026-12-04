import { LitElement, css, html, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { base } from '../../core/styles.js';
import '@marmotdata/icons/define.js';

/**
 * Tiles are cards that are one target: a ready-made task to start from, an asset node in a list
 * view of lineage, a way to begin. The whole tile is a button (or a link with `href`) with a short
 * title, an optional icon or provider logo before it, one quiet line of `description` and an
 * optional `meta` row for tags or a status pill. Lay tiles out in a grid; they never nest.
 *
 * A tile that picks one of a few options is a radio, not a button: use `mm-radio-group variant="tiles"`
 * so the group keeps radio semantics and arrow keys. A tile that toggles a choice of its own sets
 * `pressed`; one that folds detail open beneath it sets `expanded`, which adds a chevron.
 *
 * A summary tile names a part of something and shows its current value, such as "When it runs"
 * over "Every Monday at 09:00" at the top of a draft. Give the part as `label` and the value as the
 * title; the value is regular weight, and the chevron sits at the end of the label row on every
 * tile in the set. With `expanded="true"` it shows the ink border, so the open tile reads as the
 * one its panel below belongs to; keep one open at a time and give the panel the same heading.
 *
 * The tile's text is its accessible name, title first, so keep the description to one short line
 * and the meta row to a few words. Hover darkens the border; tiles never lift. Selected (`pressed="true"`) is the neutral selection fill with an ink border, never
 * burnt sienna.
 *
 * Keyboard follows the WAI-ARIA button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/):
 * Tab reaches the tile, Enter and Space activate it; a link tile activates with Enter.
 *
 * @tagname mm-tile
 * @summary A card that is one button or link: icon, title, description.
 * @slot - The title.
 * @slot icon - A leading mark, if you need more than `icon` or `provider`.
 * @slot meta - Tags or a status pill under the description.
 * @csspart tile - The native button or link.
 * @csspart label - The label row of a summary tile.
 * @csspart title - The title row.
 * @csspart description - The description line.
 * @csspart meta - The meta row.
 */
export class MmTile extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [
    base,
    css`
      :host {
        display: grid;
        min-width: 0;
      }
      .tile {
        all: unset;
        box-sizing: border-box;
        display: grid;
        align-content: start;
        gap: var(--space-1);
        min-width: 0;
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--mm-control-border);
        border-radius: var(--radius-md);
        background: var(--mm-surface);
        color: var(--mm-text);
        font: var(--text-dense);
        letter-spacing: var(--tracking-dense);
        text-align: start;
        cursor: pointer;
        transition:
          border-color var(--mm-dur-press) var(--mm-ease),
          background-color var(--mm-dur-press) var(--mm-ease);
      }
      .tile:hover {
        border-color: var(--mm-text);
      }
      .tile:focus-visible {
        outline: var(--mm-focus-ring-width, 2px) solid var(--mm-text);
        outline-offset: var(--mm-focus-ring-offset, 2px);
      }
      /* Selected: ink border thickened inside without moving the layout, on the neutral selection fill. */
      .tile[aria-pressed='true'] {
        border-color: var(--mm-text);
        background: var(--mm-selected);
        box-shadow: inset 0 0 0 1px var(--mm-text);
      }
      /* Open: the same ink border as selected, so the panel it opened reads as its own */
      .tile[aria-expanded='true'] {
        border-color: var(--mm-text);
        box-shadow: inset 0 0 0 1px var(--mm-text);
      }
      .label {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        font: var(--text-label);
        letter-spacing: var(--tracking-label, normal);
        color: var(--mm-text-2);
      }
      .label > span {
        flex: 1;
        min-width: 0;
      }
      .summary .title {
        font-weight: inherit;
        align-items: flex-start;
      }
      .tile[aria-disabled='true'] {
        cursor: not-allowed;
        background: var(--mm-sunken);
        border-color: var(--mm-rule);
        color: var(--mm-text-3);
      }
      .title {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        font-weight: 600;
      }
      .name {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .title mm-icon,
      .title mm-provider-logo,
      .title ::slotted([slot='icon']) {
        flex: none;
      }
      .lead {
        color: var(--mm-text-2);
      }
      .chevron {
        color: var(--mm-text-2);
        transition: transform var(--mm-dur-press) var(--mm-ease);
      }
      .tile[aria-expanded='true'] .chevron {
        transform: rotate(180deg);
      }
      .description {
        color: var(--mm-text-2);
        font: var(--text-caption);
        letter-spacing: var(--tracking-caption);
        overflow-wrap: anywhere;
      }
      .tile[aria-disabled='true'] .description,
      .tile[aria-disabled='true'] .lead {
        color: var(--mm-text-3);
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
        margin-block-start: var(--space-1);
      }
      .meta:not(.has) {
        display: none;
      }
    `,
  ];

  /** For a summary tile: the part it names, shown over the title, which is then the current value. */
  @property() accessor label = '';
  /** One quiet line under the title. */
  @property() accessor description = '';
  /** Leading Material Symbols icon name. */
  @property() accessor icon = '';
  /** Leading provider logo (for an asset), in place of `icon`. */
  @property() accessor provider = '';
  /** Renders a link instead of a button. */
  @property() accessor href = '';
  @property() accessor target = '';
  @property({ type: Boolean, reflect: true }) accessor disabled = false;
  /** For a tile that toggles a choice of its own: reflects aria-pressed and shows the selected state. */
  @property({ reflect: true }) accessor pressed: 'true' | 'false' | undefined;
  /** For a tile that folds detail open beneath it: reflects aria-expanded and adds a chevron. */
  @property({ reflect: true }) accessor expanded: 'true' | 'false' | undefined;
  /** The id of the element `expanded` shows and hides. */
  @property() accessor controls = '';

  @query('.tile') accessor #tile!: HTMLElement | null;
  #hasMeta = false;

  constructor() {
    super();
    // Swallow clicks while disabled, on the host too, so frameworks' onclick never runs.
    this.addEventListener('click', (e) => {
      if (this.disabled) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    });
  }

  override focus(options?: FocusOptions): void {
    this.#tile?.focus(options);
  }
  override blur(): void {
    this.#tile?.blur();
  }

  #onMeta = (e: Event) => {
    this.#hasMeta = (e.target as HTMLSlotElement).assignedElements().length > 0;
    this.requestUpdate();
  };

  override render() {
    const lead = this.provider
      ? html`<mm-provider-logo class="lead" provider=${this.provider} size="20" decorative></mm-provider-logo>`
      : this.icon
        ? html`<mm-icon class="lead" name=${this.icon} size="16" aria-hidden="true"></mm-icon>`
        : html`<slot name="icon"></slot>`;
    const chevron = this.expanded ? html`<mm-icon class="chevron" name="expand-more" aria-hidden="true"></mm-icon>` : nothing;
    const inner = html`${this.label ? html`<span part="label" class="label"><span>${this.label}</span>${chevron}</span>` : nothing}<span part="title" class="title"
        >${lead}<span class="name"><slot></slot></span
        >${this.label ? nothing : chevron}</span
      >${this.description ? html`<span part="description" class="description">${this.description}</span>` : nothing}<span
        part="meta"
        class=${this.#hasMeta ? 'meta has' : 'meta'}
        ><slot name="meta" @slotchange=${this.#onMeta}></slot
      ></span>`;
    if (this.href && !this.disabled) {
      return html`<a part="tile" class=${this.label ? 'tile summary' : 'tile'} href=${this.href} target=${ifDefined(this.target || undefined)}
        rel=${ifDefined(this.target === '_blank' ? 'noopener noreferrer' : undefined)}>${inner}</a>`;
    }
    return html`<button
      part="tile"
      class=${this.label ? 'tile summary' : 'tile'}
      type="button"
      aria-disabled=${this.disabled ? 'true' : 'false'}
      aria-pressed=${ifDefined(this.pressed)}
      aria-expanded=${ifDefined(this.expanded)}
      aria-controls=${ifDefined(this.controls || undefined)}
    >
      ${inner}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-tile': MmTile;
  }
}
