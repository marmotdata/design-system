import { LitElement, css, html, nothing } from 'lit';
import { property, query } from 'lit/decorators.js';
import { base } from '../../core/styles.js';
import { emit } from '../../core/events.js';
import '@marmotdata/icons/define.js';

export interface MmSuggestionDetail {
  /** The text to write into the box. */
  value: string;
}

/**
 * A suggestion is a prompt starter: a sentence the person could have typed, such as "Every Monday,
 * list pull requests waiting for review", offered under a composer. Choosing it fills the box so
 * the person can edit it first; it never sends. It is quieter than any button: regular weight, no
 * border and no fill until hover or focus, with the logo of the source it uses (`provider`) or a
 * plain icon (`icon`) before it. It wraps rather than truncating, so the whole sentence is always
 * its accessible name.
 *
 * Put suggestions in `mm-composer`'s `suggestions` slot, which lays them out under the box and
 * fills it on choice. Write each as a full sentence in sentence case with no full stop, keep to
 * three (four on a wide page), and never use `mm-button`, `mm-filter-pill` or `mm-tag` for one.
 *
 * `variant="row"` draws it as one row of a list for a composer that leads its page: the mark at
 * the start, the sentence, and a muted `meta` tag at the end such as when the job runs ("Every
 * Monday"). Rows have no border of their own, an even height and a highlight on hover and focus;
 * the composer stacks them across its full width as one quiet group. When `meta` says when it
 * runs, leave that out of the sentence and give the whole sentence as `value`, so nothing is said
 * twice.
 *
 * Keyboard follows the WAI-ARIA button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/):
 * Tab reaches it, Enter and Space choose it.
 *
 * @tagname mm-suggestion
 * @summary A sentence that fills a composer when chosen.
 * @slot - The sentence.
 * @slot icon - A leading mark, if you need more than `provider` or `icon`.
 * @csspart button - The native button.
 * @csspart mark - The leading mark.
 * @csspart text - The sentence.
 * @csspart meta - The muted tag at the end of a row.
 * @cssprop --mm-suggestion-ink - The resting text colour; the composer dims it while it is busy.
 * @cssprop --mm-suggestion-inset - A row's inline padding; the composer sets it so marks line up with its text.
 * @fires mm-activate - {MmSuggestionDetail} When the suggestion is chosen, with the text to write.
 */
export class MmSuggestion extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [
    base,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      button {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        width: 100%;
        min-height: 28px;
        padding: var(--space-1) var(--space-2);
        border-radius: var(--radius-sm);
        color: var(--mm-suggestion-ink, var(--mm-text-2));
        font: var(--text-dense);
        letter-spacing: var(--tracking-dense, normal);
        text-align: start;
        white-space: normal;
        cursor: pointer;
        transition:
          color var(--mm-dur-press) var(--mm-ease),
          background-color var(--mm-dur-press) var(--mm-ease);
      }
      button:hover,
      button:focus-visible {
        color: var(--mm-text);
        background: var(--mm-sunken);
      }
      button:focus-visible {
        outline: var(--mm-focus-ring-width, 2px) solid var(--mm-text);
        outline-offset: var(--mm-focus-ring-offset, 2px);
      }
      button:disabled {
        color: var(--mm-text-3);
        background: transparent;
        cursor: not-allowed;
      }
      /* The mark sits on the first line, however many lines the sentence takes */
      .mark {
        flex: none;
        display: inline-flex;
        align-items: center;
        height: 1lh;
      }
      .mark:not(.has) {
        display: none;
      }
      .mark mm-icon {
        color: var(--mm-text-3);
      }
      .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: break-word;
      }
      @media (pointer: coarse) {
        button {
          min-height: 32px;
        }
      }
      /* A row: one line of a quiet list, even in height, with the timing as a muted tag at the end */
      :host([variant='row']) button {
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-1) var(--space-3);
        min-height: 44px;
        padding: var(--space-2) var(--mm-suggestion-inset, var(--space-3));
        border-radius: var(--radius-md);
        color: var(--mm-suggestion-ink, var(--mm-text));
        font: var(--text-body);
        letter-spacing: var(--tracking-body, normal);
      }
      :host([variant='row']) .mark {
        height: auto;
      }
      :host([variant='row']) .text {
        flex: 1 1 12rem;
      }
      .meta {
        flex: none;
        margin-inline-start: auto;
        padding: 0 var(--space-2);
        border-radius: var(--radius-sm);
        background: var(--mm-sunken);
        color: var(--mm-text-2);
        font: var(--text-caption);
        letter-spacing: var(--tracking-caption);
        white-space: nowrap;
        transition: background-color var(--mm-dur-press) var(--mm-ease);
      }
      button:hover .meta,
      button:focus-visible .meta {
        background: var(--mm-surface);
      }
      button:disabled .meta {
        color: var(--mm-text-3);
        background: var(--mm-sunken);
      }
    `,
  ];

  /** Leading provider logo for the source the suggestion uses, such as `kubernetes`. */
  @property() accessor provider = '';
  /** Leading Material Symbols icon, in place of `provider`, for a suggestion that uses no one source. */
  @property() accessor icon = '';
  /** The text to write into the box, when it differs from the sentence shown. Defaults to the sentence. */
  @property() accessor value = '';
  @property({ type: Boolean, reflect: true }) accessor disabled = false;
  /** `line` (the default) is a quiet line of text; `row` is a row of a list for a composer that leads its page. */
  @property({ reflect: true }) accessor variant: 'line' | 'row' = 'line';
  /** On a row, a few muted words at the end, such as when the job runs. */
  @property() accessor meta = '';

  @query('button') accessor #button!: HTMLButtonElement | null;
  #hasIcon = false;

  override focus(options?: FocusOptions): void {
    this.#button?.focus(options);
  }
  override blur(): void {
    this.#button?.blur();
  }

  /** The text choosing it writes. */
  get text(): string {
    return this.value || (this.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  #onIcon = (e: Event) => {
    this.#hasIcon = (e.target as HTMLSlotElement).assignedElements().length > 0;
    this.requestUpdate();
  };

  #onClick = () => {
    if (this.disabled) return;
    emit(this, 'mm-activate', { value: this.text } satisfies MmSuggestionDetail);
  };

  override render() {
    const mark = this.provider
      ? html`<mm-provider-logo provider=${this.provider} size="16" decorative></mm-provider-logo>`
      : this.icon
        ? html`<mm-icon name=${this.icon} size="16" aria-hidden="true"></mm-icon>`
        : html`<slot name="icon" @slotchange=${this.#onIcon}></slot>`;
    const has = !!(this.provider || this.icon) || this.#hasIcon;
    return html`<button part="button" type="button" ?disabled=${this.disabled} @click=${this.#onClick}>
      <span part="mark" class=${has ? 'mark has' : 'mark'}>${mark}</span>
      <span part="text" class="text"><slot></slot></span>
      ${this.variant === 'row' && this.meta ? html`<span part="meta" class="meta">${this.meta}</span>` : nothing}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-suggestion': MmSuggestion;
  }
}
