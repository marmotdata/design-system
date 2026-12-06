import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { base, visuallyHidden } from '../../core/styles.js';
import { emit } from '../../core/events.js';
import { t } from '../../core/strings.js';
import { uid } from '../../core/id.js';
import '@marmotdata/icons/define.js';

export type ChatStepState = 'running' | 'done' | 'failed';

/**
 * A step an agent took while answering, in plain words: "Searched the catalog", "Read
 * orders_daily", "Couldn't read the lineage". It is one quiet caption line in `mm-text-2` with an
 * icon for its state, never function-call syntax or token counts.
 *
 * `running` shows a small spinner (a still ring under reduced motion) and tells screen readers it
 * is in progress; `done` shows a tick and no word, because finishing is the expected path; `failed`
 * shows an error icon and the word "Failed" in crimson, so colour is never the only signal.
 *
 * Raw input folds away, as in runs and traces: put the exact request (an `mm-code-sample` with the
 * query or arguments, or a short list of what it read) in the `detail` slot, and the line becomes a
 * button that shows and hides it, with `aria-expanded`. Enter or Space toggles it.
 *
 * @tagname mm-chat-step
 * @summary A step an agent took, in plain words, with its raw input folded away.
 * @slot - The step in plain words ("Searched the catalog").
 * @slot detail - The raw input or result, shown when the step is opened.
 * @csspart step - The line, a button when there is detail.
 * @csspart icon - The state icon or spinner.
 * @csspart label - The words.
 * @csspart detail - The folded detail.
 * @fires mm-toggle - {{ open: boolean }} The detail was shown or hidden by the person.
 */
export class MmChatStep extends LitElement {
  static override styles = [
    base,
    visuallyHidden,
    css`
      :host {
        display: block;
        min-inline-size: 0;
        color: var(--mm-text-2);
        font: var(--text-caption);
      }
      .step {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        inline-size: 100%;
        min-block-size: 24px;
        margin: 0;
        padding: 2px 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
      }
      button.step {
        cursor: pointer;
        border-radius: var(--radius-sm);
        transition: color var(--mm-dur-press) var(--mm-ease);
      }
      button.step:hover {
        color: var(--mm-text);
      }
      .mark {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        inline-size: 16px;
        block-size: 1lh;
        color: var(--mm-text-3);
      }
      :host([state='failed']) .mark,
      .failed {
        color: var(--mm-danger);
      }
      .spinner {
        inline-size: 12px;
        block-size: 12px;
        border-radius: 50%;
        border: 1.5px solid currentColor;
        border-inline-end-color: transparent;
        animation: spin 800ms linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation: none;
          border-inline-end-color: currentColor;
          opacity: 0.6;
        }
      }
      .label {
        flex: 1;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .chev {
        flex: none;
        block-size: 1lh;
        color: var(--mm-text-3);
        transition: transform var(--mm-dur-press) var(--mm-ease);
      }
      :host([open]) .chev {
        transform: rotate(180deg);
      }
      .detail {
        padding-block: var(--space-1) var(--space-2);
        padding-inline-start: calc(16px + var(--space-2));
        min-inline-size: 0;
      }
    `,
  ];

  /** `running`, `done` (default) or `failed`. */
  @property({ reflect: true }) accessor state: ChatStepState = 'done';
  /** Whether the detail is shown. Only applies when the `detail` slot is filled. */
  @property({ type: Boolean, reflect: true }) accessor open = false;

  @state() accessor #hasDetail = false;
  @query('button') accessor #button!: HTMLButtonElement | null;
  #id = uid('chat-step');

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && typeof window !== 'undefined') this.#hasDetail = !!this.querySelector(':scope > [slot="detail"]');
    super.willUpdate(changed);
  }

  override focus(options?: FocusOptions): void {
    if (this.#button) this.#button.focus(options);
    else super.focus(options);
  }

  /** Shows or hides the detail and fires `mm-toggle`, as if the line were pressed. */
  toggle(force?: boolean): void {
    const next = force ?? !this.open;
    if (next === this.open) return;
    this.open = next;
    emit(this, 'mm-toggle', { open: next });
  }

  #onDetailSlot = (e: Event) => {
    this.#hasDetail = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
  };

  #mark() {
    if (this.state === 'running') return html`<span class="spinner"></span>`;
    return html`<mm-icon name=${this.state === 'failed' ? 'error' : 'check'} size="14"></mm-icon>`;
  }

  override render() {
    const word =
      this.state === 'failed'
        ? html` <span class="failed">${t('chatStepFailed')}</span>`
        : this.state === 'running'
          ? html` <span class="visually-hidden">(${t('chatStepRunning')})</span>`
          : nothing;
    const inner = html`<span part="icon" class="mark" aria-hidden="true">${this.#mark()}</span>
      <span part="label" class="label"><slot></slot>${word}</span>`;
    const line = this.#hasDetail
      ? html`<button
          part="step"
          class="step"
          type="button"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="${this.#id}-detail"
          @click=${() => this.toggle()}
        >
          ${inner}<mm-icon class="chev" name="expand-more" size="16" aria-hidden="true"></mm-icon>
        </button>`
      : html`<div part="step" class="step">${inner}</div>`;
    return html`${line}
      <div part="detail" class="detail" id="${this.#id}-detail" ?hidden=${!this.#hasDetail || !this.open}>
        <slot name="detail" @slotchange=${this.#onDetailSlot}></slot>
      </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-chat-step': MmChatStep;
  }
}
