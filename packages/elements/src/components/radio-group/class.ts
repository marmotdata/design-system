import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { isRtl, rovingKeydown } from '../../core/roving.js';
import { base } from '../../core/styles.js';
import { MmFieldControl, fieldStyles, str, type MmValueDetail, type ValidityResult } from '../form-field/class.js';

/**
 * One option in an `mm-radio-group`. The slotted text is the label; `description` adds a second
 * line. The group manages `checked`, focus and keyboard, and sets `tile` when it has
 * `variant="tiles"`.
 *
 * `meta` holds a short tag, such as "Recommended" on the one option most people should pick. It
 * sits at the end of the title line when both fit; when they do not, it moves onto its own line
 * under the title, so it never squeezes the title or breaks it mid-word. Its text is part of the
 * option's accessible name, so keep it to a word or two, and give at most one option in a group
 * a "Recommended" tag.
 *
 * In a tiles group, give every option a one-line `description` of similar length so the tiles
 * read as a set.
 *
 * @tagname mm-radio
 * @summary One option in a radio group.
 * @slot - The option label.
 * @slot meta - A short tag after the title, such as a "Recommended" `mm-tag`.
 * @csspart control - The circle.
 * @csspart label - The label wrapper.
 * @csspart meta - The meta wrapper after the title.
 * @csspart description - The description line.
 */
export class MmRadio extends LitElement {
  static override styles = [
    base,
    css`
      :host {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        min-height: 24px;
        padding-block: 2px;
        border-radius: var(--radius-sm);
        cursor: pointer;
        font: var(--text-dense);
        letter-spacing: var(--tracking-dense);
        color: var(--mm-text);
        outline: none;
      }
      :host(:focus-visible) {
        outline: var(--mm-focus-ring-width, 2px) solid var(--mm-text);
        outline-offset: var(--mm-focus-ring-offset, 2px);
      }
      :host([aria-disabled='true']) {
        cursor: not-allowed;
        color: var(--mm-text-3);
      }
      .circle {
        position: relative;
        flex: none;
        width: 16px;
        height: 16px;
        margin-top: 1.5px;
        /* A radio is round by definition; this is the shape, not the pill radius. */
        border-radius: 50%;
        background: var(--mm-surface);
        border: 1px solid var(--mm-control-border);
        transition: border-color var(--mm-dur-press) var(--mm-ease);
      }
      .circle::after {
        content: '';
        position: absolute;
        inset: 3px;
        border-radius: 50%;
        background: var(--mm-text);
        transform: scale(0);
        transition: transform var(--mm-dur-press) var(--mm-ease);
      }
      :host(:hover) .circle {
        border-color: var(--mm-text);
      }
      :host([aria-checked='true']) .circle {
        border-color: var(--mm-text);
      }
      :host([aria-checked='true']) .circle::after {
        transform: scale(1);
      }
      :host([data-invalid]) .circle {
        border-color: var(--mm-danger);
      }
      :host([aria-disabled='true']) .circle {
        background: var(--mm-sunken);
        border-color: var(--mm-rule);
      }
      :host([aria-disabled='true']) .circle::after {
        background: var(--mm-text-3);
      }
      .text {
        display: grid;
        min-width: 0;
      }
      /* The title has priority. Each item starts at its full width, so when the title and the tag
         do not fit on one line the tag wraps onto its own line under the title instead of
         squeezing it; the title then grows to fill its line, which keeps a tag that fits at the
         line end. */
      .head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: var(--space-1) var(--space-2);
        min-width: 0;
      }
      .head [part='label'] {
        flex: 1 1 auto;
        min-width: 0;
        /* Breaks only a word too long for a line of its own, such as an identifier; never mid-word otherwise. */
        overflow-wrap: break-word;
      }
      .meta {
        display: inline-flex;
        flex: none;
        gap: var(--space-1);
        font-weight: 400;
        white-space: nowrap;
      }
      .meta:not(.has) {
        display: none;
      }
      .description {
        font: var(--text-caption);
        color: var(--mm-text-3);
        overflow-wrap: break-word;
      }
      /* Tile: the whole bordered card is the target, the radio mark stays at rest beside a 600 title. */
      :host([tile]) {
        gap: var(--space-3);
        min-width: 0;
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--mm-control-border);
        border-radius: var(--radius-md);
        background: var(--mm-surface);
        transition:
          border-color var(--mm-dur-press) var(--mm-ease),
          background-color var(--mm-dur-press) var(--mm-ease);
      }
      :host([tile]:hover) {
        border-color: var(--mm-text);
      }
      :host([tile][aria-checked='true']) {
        border-color: var(--mm-text);
        background: var(--mm-selected);
        box-shadow: inset 0 0 0 1px var(--mm-text);
      }
      :host([tile][data-invalid]) {
        border-color: var(--mm-danger);
      }
      :host([tile][aria-disabled='true']) {
        background: var(--mm-sunken);
        border-color: var(--mm-rule);
      }
      :host([tile]) [part='label'] {
        font-weight: 600;
        /* A tile title is a few plain words: they wrap between words, never inside one. */
        overflow-wrap: normal;
      }
      :host([tile]) .text {
        gap: var(--space-1);
      }
      /* Peat contrast: tertiary text on a tile, selected or not, steps up to ink-2. */
      :host([tile]) .description {
        color: var(--mm-text-2);
      }
    `,
  ];

  /** Submitted by the group when this option is chosen. */
  @property() accessor value = '';
  /** Set by the group. The `checked` attribute marks the default option the form resets to. */
  @property({ type: Boolean }) accessor checked = false;
  @property({ type: Boolean, reflect: true }) accessor disabled = false;
  /** A second line under the label. */
  @property() accessor description = '';
  /** Set by the group when the whole group is disabled. */
  @property({ attribute: false }) accessor groupDisabled = false;
  /** Set by the group when it has `variant="tiles"`: draws the option as a bordered tile. */
  @property({ type: Boolean, reflect: true }) accessor tile = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'radio');
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  protected override willUpdate(): void {
    this.setAttribute('aria-checked', this.checked ? 'true' : 'false');
    if (this.disabled || this.groupDisabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
    if (this.description) this.setAttribute('aria-description', this.description);
    else this.removeAttribute('aria-description');
  }

  #hasMeta = false;
  #onMeta = (e: Event) => {
    this.#hasMeta = (e.target as HTMLSlotElement).assignedElements().length > 0;
    this.requestUpdate();
  };

  override render() {
    return html`<span part="control" class="circle"></span
      ><span class="text"
        ><span class="head"
          ><span part="label"><slot></slot></span
          ><span part="meta" class=${this.#hasMeta ? 'meta has' : 'meta'}><slot name="meta" @slotchange=${this.#onMeta}></slot></span></span
        >${this.description ? html`<span part="description" class="description" aria-hidden="true">${this.description}</span>` : nothing}</span
      >`;
  }
}

/**
 * Radio groups pick exactly one of a few options that are all worth seeing at once: a refresh
 * schedule, a sampling strategy, a lineage depth. For more than five options, use a select. The
 * group label works as a legend: it names the group and sits above it in the label style.
 *
 * Keyboard follows the WAI-ARIA radio group pattern
 * (https://www.w3.org/WAI/ARIA/apg/patterns/radio/): Tab enters the group on the chosen option (or
 * the first), arrow keys move and choose (Left and Right swap in right-to-left), Space chooses the
 * focused option, and Tab leaves the group. `orientation` only changes the layout.
 *
 * `variant="tiles"` draws each option as a bordered tile, with a 600 title and the description
 * beneath: for a choice that leads a form, such as how a task starts. The number of options sets
 * the grid, so no tile sits alone on a row: two or three side by side, four in two rows of two, and
 * five or more one under another. A group too narrow for its columns stacks the tiles. The keyboard
 * and semantics are the same. For tiles that act at once rather than choose, use `mm-tile`.
 *
 * Form-associated: submits the chosen `value` under `name`. `required` means one must be chosen.
 * The `value` attribute, or the `checked` attribute on an `mm-radio`, is the default the form
 * resets to.
 *
 * @tagname mm-radio-group
 * @summary Pick one of a few options.
 * @slot - `mm-radio` options.
 * @csspart label - The group label (legend).
 * @csspart group - The radiogroup wrapper.
 * @csspart help - The help line.
 * @csspart error - The error line.
 * @fires mm-input - {MmValueDetail} When an option is chosen.
 * @fires mm-change - {MmValueDetail} When an option is chosen.
 * @fires input - When an option is chosen.
 * @fires change - When an option is chosen.
 */
export class MmRadioGroup extends MmFieldControl {
  static override styles = [
    base,
    fieldStyles,
    css`
      :host {
        display: block;
      }
      .group {
        display: grid;
        gap: 6px;
        min-width: 0;
      }
      .options {
        display: grid;
        gap: var(--space-1);
      }
      :host([orientation='horizontal']) .options {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2) var(--space-5);
      }
      /* Tiles: the option count picks the columns (2, 3, 2 by 2, then one column), and the group's
         own width decides whether there is room for them, so a tile is never left alone on a row. */
      :host([variant='tiles']) .group {
        container-type: inline-size;
      }
      :host([variant='tiles']) .options {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-3);
      }
      @container (min-width: 27rem) {
        :host([variant='tiles']) .options:is([data-count='2'], [data-count='4']) {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @container (min-width: 40rem) {
        :host([variant='tiles']) .options[data-count='3'] {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    `,
  ];

  /** The chosen option's value. */
  @property() accessor value = '';
  /** `vertical` (default) or `horizontal` layout. Arrow keys work in both directions either way. */
  @property({ reflect: true }) accessor orientation: 'vertical' | 'horizontal' = 'vertical';
  /** `list` (default) or `tiles`: each option a bordered tile, in a grid the number of options sets. */
  @property({ reflect: true }) accessor variant: 'list' | 'tiles' = 'list';

  /** The options, in order. */
  get radios(): MmRadio[] {
    return Array.from(this.querySelectorAll('mm-radio'));
  }

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('click', this.#onClick);
  }

  override focus(options?: FocusOptions): void {
    const radios = this.radios;
    (radios.find((r) => r.tabIndex === 0) ?? radios[0])?.focus(options);
  }

  protected override validationAnchor(): HTMLElement | undefined {
    return this.radios.find((r) => r.tabIndex === 0) ?? this.radios[0];
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('value')) this.setFormValue(this.value || null);
  }
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.#sync();
  }
  protected override computeValidity(): ValidityResult {
    if (this.required && !this.value) return { flags: { valueMissing: true }, message: str('selectOption', 'Select an option.') };
    return { flags: {}, message: '' };
  }

  #defaultValue(): string {
    return this.getAttribute('value') ?? this.radios.find((r) => r.hasAttribute('checked'))?.value ?? '';
  }
  formResetCallback(): void {
    this.value = this.#defaultValue();
    this.resetField();
  }
  formStateRestoreCallback(state: string | null): void {
    this.value = state ?? '';
  }

  #onSlotChange = () => {
    if (!this.value) {
      const d = this.#defaultValue();
      if (d) this.value = d;
    }
    this.#sync();
  };

  #sync() {
    const radios = this.radios;
    const disabled = this.isDisabled;
    const invalid = !!this.errorText;
    const chosen = this.value ? radios.find((r) => r.value === this.value) : undefined;
    this.renderRoot.querySelector('.options')?.setAttribute('data-count', String(radios.length));
    const stop = chosen && !chosen.disabled ? chosen : radios.find((r) => !r.disabled);
    for (const r of radios) {
      r.checked = r === chosen;
      r.groupDisabled = disabled;
      r.toggleAttribute('data-invalid', invalid);
      r.tile = this.variant === 'tiles';
      r.tabIndex = !disabled && r === stop ? 0 : -1;
    }
  }

  #choose(r: MmRadio) {
    if (this.isDisabled || r.disabled || r.value === this.value) return;
    this.value = r.value;
    this.touched = true;
    this.updateValidity();
    this.emitInput<MmValueDetail>({ value: this.value }, true);
    this.emitChange<MmValueDetail>({ value: this.value });
  }

  #onClick = (e: MouseEvent) => {
    const r = (e.target as Element).closest?.('mm-radio');
    if (!r || !this.contains(r) || r.disabled || this.isDisabled) return;
    this.#choose(r);
    r.focus();
  };

  #onKeydown = (e: KeyboardEvent) => {
    if (this.isDisabled) return;
    const radios = this.radios;
    const current = radios.indexOf(e.target as MmRadio);
    if (current < 0) return;
    if (e.key === ' ') {
      e.preventDefault();
      this.#choose(radios[current]!);
      return;
    }
    if (e.key === 'Home' || e.key === 'End') return;
    const next = rovingKeydown(e, radios, current, { orientation: 'both', rtl: isRtl(this), wrap: true });
    if (next !== null) this.#choose(radios[next]!);
  };

  override render() {
    const invalid = !!this.errorText;
    return html`<div class="field">
      <div
        part="group"
        class="group"
        role="radiogroup"
        aria-labelledby=${this.ids.label}
        aria-describedby=${ifDefined(this.describedBy())}
        aria-required=${ifDefined(this.required ? 'true' : undefined)}
        aria-invalid=${invalid ? 'true' : 'false'}
        aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
      >
        ${this.renderLabel(false)}
        <div class=${classMap({ options: true })}><slot @slotchange=${this.#onSlotChange}></slot></div>
      </div>
      ${this.renderMessages()}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-radio-group': MmRadioGroup;
    'mm-radio': MmRadio;
  }
}
