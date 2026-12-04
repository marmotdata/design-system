import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { base, visuallyHidden } from '../../core/styles.js';
import { onStringsChange, tr } from '../../core/strings.js';
import { emit } from '../../core/events.js';
import '@marmotdata/icons/define.js';
import '../button/define.js';

export type MmInstructionState = 'upcoming' | 'current' | 'done';

/**
 * Numbered instructions a person follows in order outside the current screen, such as setting up an
 * existing GitHub App: copy this URL, then paste the App ID, then upload the key. Each step is an
 * `mm-instruction` with a short heading and whatever it needs beneath (fields, a copy button, a
 * caption). It is an ordered list: the numbers are drawn for sight and assistive technology reads the
 * position from the list itself.
 *
 * When the page can check the steps (a value entered, a file uploaded), set `state` on each
 * `mm-instruction` (`done`, `current` or `upcoming`). A rail then joins the numbers on the left,
 * burnt sienna up to the current step, and finished steps fold away to their heading and a one-line
 * summary with an Edit button. Steps the page can't check stay stateless, and a list with no states
 * looks exactly as before.
 *
 * Use `mm-stepper` instead for a multi-page flow that tracks progress, and a plain stack for a form
 * whose fields can be filled in any order. Don't number fewer than two steps.
 *
 * @tagname mm-instructions
 * @summary Numbered steps a person follows in order.
 * @slot - `mm-instruction` elements.
 * @csspart list - The wrapper that stacks the steps.
 * @cssprop [--mm-instructions-gap=var(--space-8)] - Space between steps.
 */
export class MmInstructions extends LitElement {
  static override styles = [
    base,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .list {
        --_mm-instructions-gap: var(--mm-instructions-gap, var(--space-8));
        display: flex;
        flex-direction: column;
        gap: var(--_mm-instructions-gap);
      }
      /* Folded steps are a line each, so a stepped list sits closer together. */
      :host([stepped]) .list {
        --_mm-instructions-gap: var(--mm-instructions-gap, var(--space-5));
      }
    `,
  ];

  #observer?: MutationObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
    // A step's state decides whether the list draws a rail, so watch it as well as the children.
    this.#observer ??= new MutationObserver(() => this.#sync());
    this.#observer.observe(this, { subtree: true, attributes: true, attributeFilter: ['state'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  #sync(): void {
    const steps = [...this.children].filter((c): c is MmInstruction => c instanceof MmInstruction);
    const stepped = steps.some((s) => !!s.state);
    this.toggleAttribute('stepped', stepped);
    steps.forEach((s, i) => {
      s.index = i + 1;
      s.rail = stepped;
      s.last = i === steps.length - 1;
    });
  }

  override render() {
    return html`<div class="list" part="list"><slot @slotchange=${() => this.#sync()}></slot></div>`;
  }
}

/**
 * One step in an `mm-instructions` list: its number, a short heading saying what to do ("Paste the
 * App ID and client ID") and the content that does it beneath. The number is set by the list.
 *
 * With `state`, the step shows where the person is. `done` draws a filled marker with a check and
 * folds the step to its heading, the `summary` line ("App ID 1284019") and an Edit button that opens
 * it again; `current` draws a burnt-sienna outline round the number and has `aria-current="step"`;
 * `upcoming` shows only the heading until `open` is set. Each state is also given as a word to
 * assistive technology. A step that loses focus while it is still being typed in stays open until
 * focus leaves it, so it never folds under the cursor.
 *
 * @tagname mm-instruction
 * @summary One numbered step: a heading and its content.
 * @slot - The step's content: fields, a copy button, a caption.
 * @slot heading - The heading, if it needs markup. Otherwise use `heading`.
 * @csspart marker - The number, or the check when done.
 * @csspart heading - The heading.
 * @csspart summary - The one-line summary of a done step.
 * @csspart content - The wrapper around the content.
 * @fires mm-toggle - {{ open: boolean }} Edit or Close was pressed on a done step.
 */
export class MmInstruction extends LitElement {
  static override styles = [
    base,
    visuallyHidden,
    css`
      :host {
        position: relative;
        display: grid;
        grid-template-columns: 24px minmax(0, 1fr);
        column-gap: var(--space-3);
        min-width: 0;
      }
      .marker {
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        border: 1px solid var(--mm-rule);
        border-radius: var(--radius-sm);
        font: var(--text-caption);
        font-variant-numeric: tabular-nums;
        color: var(--mm-text-2);
      }
      .body {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        min-width: 0;
      }
      .heading {
        padding-block-start: 2px;
        font: var(--text-body-strong);
        color: var(--mm-text);
        overflow-wrap: anywhere;
      }
      .content {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        min-width: 0;
      }
      .content:not(.filled),
      .content.folded {
        display: none;
      }
      /* Stepped: shape and fill say the state, the words say it again for screen readers. */
      :host([state]) .marker {
        background: var(--mm-surface);
        transition:
          background-color var(--mm-dur-press) var(--mm-ease),
          border-color var(--mm-dur-press) var(--mm-ease),
          color var(--mm-dur-press) var(--mm-ease);
      }
      :host([state='upcoming']) .marker {
        border-color: var(--mm-control-border);
      }
      :host([state='current']) .marker {
        border: 2px solid var(--mm-primary);
        color: var(--mm-primary);
        font-weight: 700;
      }
      :host([state='done']) .marker {
        border-color: var(--mm-primary-fill);
        background: var(--mm-primary-fill);
        color: var(--mm-on-primary);
      }
      :host([state='upcoming']) .heading {
        color: var(--mm-text-2);
      }
      .row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--space-3);
        min-width: 0;
      }
      .titles {
        display: grid;
        gap: 2px;
        min-width: 0;
      }
      .summary {
        font: var(--text-caption);
        color: var(--mm-text-2);
        overflow-wrap: anywhere;
      }
      .heading:focus {
        outline: none;
      }
      .heading:focus-visible {
        outline: var(--mm-focus-ring-width, 2px) solid var(--mm-text);
        outline-offset: var(--mm-focus-ring-offset, 2px);
        border-radius: var(--radius-sm);
      }
      /* The rail joins this marker to the next one, across the list's gap. */
      .rail {
        display: none;
        position: absolute;
        inset-block-start: 28px;
        inset-block-end: calc(4px - var(--_mm-instructions-gap, var(--space-8)));
        inset-inline-start: 11.5px;
        inline-size: 1px;
        background: var(--mm-rule);
        transition: background-color var(--mm-dur-press) var(--mm-ease);
      }
      :host([rail]:not([last])) .rail {
        display: block;
      }
      :host([state='done']) .rail {
        background: var(--mm-primary);
      }
      @media (prefers-reduced-motion: reduce) {
        .marker,
        .rail {
          transition: none !important;
        }
      }
    `,
  ];

  /** What to do in this step, in a few words and sentence case. */
  @property() accessor heading = '';
  /** The step's number, starting at 1. Set by `mm-instructions`. */
  @property({ type: Number, reflect: true }) accessor index = 0;
  /** Where the person is: `done`, `current` or `upcoming`. Leave it unset for steps the page can't check. */
  @property({ reflect: true }) accessor state: MmInstructionState | undefined;
  /** One line shown under the heading once the step is done, such as "App ID 1284019". */
  @property() accessor summary = '';
  /** Shows the content of a done or upcoming step. Edit and Close set it. */
  @property({ type: Boolean, reflect: true }) accessor open = false;
  /** Set by `mm-instructions` when any step has a state, to draw the rail. */
  @property({ type: Boolean, reflect: true }) accessor rail = false;
  /** Set by `mm-instructions` on the final step, which has no rail below it. */
  @property({ type: Boolean, reflect: true }) accessor last = false;

  #filled = false;
  /** Kept open while focus is inside, so a step never folds under the cursor. */
  #held = false;
  #offStrings?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    this.addEventListener('focusout', this.#onFocusOut);
    this.#offStrings = onStringsChange(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('focusout', this.#onFocusOut);
    this.#offStrings?.();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('state') && this.#folds() && this.matches(':focus-within')) this.#held = true;
  }

  protected override updated(): void {
    if (this.state === 'current') this.setAttribute('aria-current', 'step');
    else this.removeAttribute('aria-current');
  }

  /** Moves focus to the step's heading, for example after the step before it is finished. */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.heading')?.focus(options);
  }

  #onFocusOut = (e: FocusEvent): void => {
    if (!this.#held) return;
    const next = e.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
    this.#held = false;
    this.requestUpdate();
  };

  /** Whether the state alone would hide the content. */
  #folds(): boolean {
    return (this.state === 'done' || this.state === 'upcoming') && !this.open;
  }

  #toggle = (): void => {
    // Close also folds a step held open by focus; Edit opens it.
    const shown = !this.#folds() || this.#held;
    this.#held = false;
    this.open = !shown;
    emit<{ open: boolean }>(this, 'mm-toggle', { open: this.open });
  };

  #onContent(e: Event): void {
    const filled = (e.target as HTMLSlotElement)
      .assignedNodes({ flatten: true })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim());
    if (filled !== this.#filled) {
      this.#filled = filled;
      this.requestUpdate();
    }
  }

  #word(): string {
    return this.state === 'done'
      ? tr('instructionDone', 'Done')
      : this.state === 'current'
        ? tr('instructionCurrent', 'Current step')
        : tr('instructionUpcoming', 'Not started');
  }

  override render() {
    const folded = this.#folds() && !this.#held;
    const done = this.state === 'done';
    const heading = html`<div class="heading" part="heading" tabindex="-1">
      <slot name="heading">${this.heading}</slot>${
        this.state ? html`<span class="visually-hidden">, ${this.#word()}</span>` : nothing
      }
    </div>`;
    return html`<span class="marker" part="marker" aria-hidden="true"
        >${done ? html`<mm-icon name="check" size="16"></mm-icon>` : this.index || ''}</span
      >
      <span class="rail" aria-hidden="true"></span>
      <div class="body">
        ${
          done
            ? html`<div class="row">
                <div class="titles">
                  ${heading}${
                    this.summary && folded ? html`<span class="summary" part="summary">${this.summary}</span>` : nothing
                  }
                </div>
                <mm-button variant="text" size="sm" expanded=${folded ? 'false' : 'true'} @click=${this.#toggle}
                  >${!folded ? tr('instructionClose', 'Close') : tr('instructionEdit', 'Edit')}<span
                    class="visually-hidden"
                    >: ${this.heading}</span
                  ></mm-button
                >
              </div>`
            : heading
        }
        <div class="content ${this.#filled ? 'filled' : ''} ${folded ? 'folded' : ''}" part="content">
          <slot @slotchange=${this.#onContent}></slot>
        </div>
      </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-instructions': MmInstructions;
    'mm-instruction': MmInstruction;
  }
}
