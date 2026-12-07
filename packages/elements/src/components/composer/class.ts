import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { base } from '../../core/styles.js';
import { tr } from '../../core/strings.js';
import { isModKey, prefersReducedMotion } from '../../core/platform.js';
import { emit } from '../../core/events.js';
import { MmFieldControl, fieldStyles, nativeValidity, type MmValueDetail } from '../form-field/class.js';
import '../button/define.js';
import '../kbd/define.js';
import '../suggestion/define.js';
import type { MmSuggestionDetail } from '../suggestion/class.js';

/** How long each rotating placeholder shows, in milliseconds. */
const ROTATE_MS = 4000;
/** The tallest the box grows, in lines, before it scrolls. */
const MAX_LINES = 16;
/** More suggestions than this stop being read; the page should pick fewer. */
const MAX_SUGGESTIONS = 4;

/**
 * The composer is where a person describes work in their own words, such as the first screen of
 * New task: a large box on the surface with room to write, a bar beneath it with the one primary
 * action at the end and, in the `footer` slot at the start, context or a quiet way round the box
 * (an `mm-button variant="text"` such as "Set up manually"). It grows with
 * what is written, up to about sixteen lines, then scrolls.
 *
 * Ideas for what to write are `mm-suggestion` elements in the `suggestions` slot, laid out under the
 * box as a group named by `suggestions-label` ("Ideas" by default). Choosing one fires `mm-suggest`
 * first (cancel it to do something else), then fills the box, fires `mm-input`, moves focus to the
 * end of the text and announces it; it never sends. Suggestions rest while the composer is loading
 * or disabled. Keep to three, four at most.
 *
 * `variant="row"` suggestions turn the group into one quiet list across the composer's full width,
 * each row's mark lined up with the text in the box. Use rows when the composer leads its page;
 * keep the quiet lines anywhere else.
 *
 * `placeholder` is one short line on what to say. Give no example sentence: the suggestions are the
 * examples.
 *
 * `placeholders` gives a few examples that take turns while the box is empty, fading every four
 * seconds, for a composer with no suggestions; with suggestions, use one static `placeholder` so
 * nothing is shown twice. They are decoration: assistive technology hears only the first, as the
 * native placeholder, and nothing rotates under reduced motion, while focused with text, or once
 * anything is typed. Ctrl+Enter (⌘+Enter on Apple) or the button fires `mm-submit`; with `enter-sends`,
 * as in a chat, Enter sends and Shift+Enter starts a new line, and the hint shows ↵ alone. The composer
 * never submits an enclosing form itself, so the page decides what sending means.
 *
 * Form-associated: submits `value` under `name`, validates `required` and `maxlength`, resets with
 * the form and is disabled by a disabled fieldset.
 *
 * @tagname mm-composer
 * @summary A large box for describing work in your own words, with a send action.
 * @slot footer - The start of the bottom bar: context, or a quiet way round the box such as "Set up manually".
 * @slot suggestions - `mm-suggestion` elements under the box, each filling it when chosen.
 * @csspart label - The label.
 * @csspart control - The panel around the text and the bar.
 * @csspart textarea - The native textarea.
 * @csspart bar - The bottom bar.
 * @csspart submit - The send button.
 * @csspart help - The help line.
 * @csspart suggestions - The group of suggestions under the box.
 * @csspart error - The error line.
 * @fires mm-input - {MmValueDetail} On every edit.
 * @fires mm-change - {MmValueDetail} When the value is committed (blur after editing).
 * @fires mm-submit - {MmValueDetail} When the person sends: the button, or Ctrl+Enter (⌘+Enter on Apple), or Enter with `enter-sends`.
 * @fires mm-suggest - {MmValueDetail} When a suggestion is chosen, before it fills the box. Cancelable.
 * @fires input - Native, composed; on every edit.
 * @fires change - Native, re-dispatched on the host when the value is committed.
 */
export class MmComposer extends MmFieldControl {
  static override styles = [
    base,
    fieldStyles,
    css`
      :host {
        display: block;
      }
      .panel {
        display: grid;
        gap: var(--space-3);
        padding: var(--space-4) var(--space-5);
        background: var(--mm-surface);
        border: 1px solid var(--mm-control-border);
        border-radius: var(--radius-md);
        cursor: text;
        transition: border-color var(--mm-dur-press) var(--mm-ease);
      }
      .panel:hover {
        border-color: var(--mm-text-2);
      }
      /* Writing shows one ring, the box's own border thickened inside as on every field; the send button keeps its own ring */
      .panel:has(textarea:focus) {
        border-color: var(--mm-text);
        box-shadow: inset 0 0 0 1px var(--mm-text);
      }
      .panel.invalid,
      .panel.invalid:hover {
        border-color: var(--mm-danger);
      }
      .panel.invalid:has(textarea:focus) {
        box-shadow: inset 0 0 0 1px var(--mm-danger);
      }
      .panel.disabled,
      .panel.disabled:hover {
        background: var(--mm-sunken);
        border-color: var(--mm-rule);
        cursor: not-allowed;
      }
      .writing {
        position: relative;
        display: grid;
      }
      textarea {
        all: unset;
        display: block;
        width: 100%;
        min-height: calc(var(--_rows, 4) * 1.5em);
        max-height: calc(${MAX_LINES} * 1.5em);
        overflow-y: auto;
        font: var(--text-body);
        letter-spacing: var(--tracking-body, normal);
        line-height: 1.5;
        color: var(--mm-text);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        resize: none;
      }
      /* The text is part of the box, so the box draws its focus, not the textarea */
      textarea:focus,
      textarea:focus-visible {
        outline: none;
      }
      textarea:disabled {
        color: var(--mm-text-3);
        cursor: not-allowed;
      }
      textarea::placeholder {
        color: var(--mm-text-3);
        opacity: 1;
      }
      /* While the examples take turns, the native placeholder (what assistive technology hears) is drawn by the overlay instead */
      .writing.rotating textarea::placeholder {
        color: transparent;
      }
      .example {
        position: absolute;
        inset: 0;
        pointer-events: none;
        font: var(--text-body);
        letter-spacing: var(--tracking-body, normal);
        line-height: 1.5;
        color: var(--mm-text-3);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        transition: opacity var(--mm-dur-dialog) var(--mm-ease);
      }
      .example.fading {
        opacity: 0;
      }
      .bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: var(--space-3);
        cursor: default;
      }
      .context {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--space-2);
        min-width: 0;
        font: var(--text-caption);
        letter-spacing: var(--tracking-caption);
        color: var(--mm-text-2);
      }
      .send {
        display: inline-flex;
        align-items: center;
        gap: var(--space-3);
        margin-inline-start: auto;
      }
      /* Inset so each suggestion's mark lines up with the text in the box */
      .suggestions {
        display: grid;
        justify-items: start;
        gap: var(--space-1);
        margin-block-start: var(--space-1);
        padding-inline: calc(var(--space-5) + 1px - var(--space-2));
      }
      .suggestions:not(.has) {
        display: none;
      }
      /* Rows: one quiet list across the box's full width, each mark in line with the text in the box */
      .suggestions.rows {
        gap: 0;
        justify-items: stretch;
        margin-block-start: var(--space-2);
        padding-inline: 0;
      }
      ::slotted([variant='row']) {
        --mm-suggestion-inset: calc(var(--space-5) + 1px);
      }
      .suggestions[inert] {
        --mm-suggestion-ink: var(--mm-text-3);
      }
      @media (max-width: 480px) {
        .suggestions {
          padding-inline: calc(var(--space-4) + 1px - var(--space-2));
        }
        ::slotted([variant='row']) {
          --mm-suggestion-inset: calc(var(--space-4) + 1px);
        }
        .panel {
          padding: var(--space-3) var(--space-4);
        }
        .send {
          width: 100%;
          justify-content: flex-end;
        }
      }
      @media (pointer: coarse) {
        textarea,
        .example {
          font-size: 16px;
        }
        .hint {
          display: none;
        }
      }
    `,
  ];

  /** The current value. The `value` attribute is the default the form resets to. */
  @property() accessor value = '';
  /** Shown while empty, and what assistive technology hears when `placeholders` is not set. */
  @property() accessor placeholder = '';
  /** Examples that take turns while the box is empty. The first is the one assistive technology hears. */
  @property({ attribute: false }) accessor placeholders: string[] = [];
  /** Lines of room before anything is written; it grows from there. */
  @property({ type: Number }) accessor rows = 4;
  /** Maximum length. */
  @property({ type: Number }) accessor maxlength: number | undefined;
  /** Shows the send button as working, and holds Ctrl+Enter until it finishes. */
  @property({ type: Boolean, reflect: true }) accessor loading = false;
  /** The send button's label. */
  @property({ attribute: 'submit-label' }) accessor submitLabel = '';
  /** Enter sends and Shift+Enter starts a new line, as in a chat. For short questions; long writing keeps the default, where Enter is a new line. */
  @property({ type: Boolean, reflect: true, attribute: 'enter-sends' }) accessor enterSends = false;
  /** What assistive technology calls the group of suggestions. Defaults to "Ideas". */
  @property({ attribute: 'suggestions-label' }) accessor suggestionsLabel = '';

  @state() private accessor turn = 0;
  @state() private accessor fading = false;
  @state() private accessor hasSuggestions = false;
  @state() private accessor rowed = false;
  @state() private accessor announcement = '';

  @query('textarea') private accessor textarea!: HTMLTextAreaElement | null;

  #timer: ReturnType<typeof setInterval> | undefined;
  #fadeTimer: ReturnType<typeof setTimeout> | undefined;

  override focus(options?: FocusOptions): void {
    this.textarea?.focus(options);
  }
  override blur(): void {
    this.textarea?.blur();
  }

  get #defaultValue(): string {
    return this.getAttribute('value') ?? '';
  }

  get #rotating(): boolean {
    return this.placeholders.length > 1 && !this.value;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#schedule();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#stop();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('value')) this.setFormValue(this.value);
  }
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('value') || changed.has('rows')) this.#resize();
    if (changed.has('value') || changed.has('placeholders')) this.#schedule();
  }
  protected override computeValidity() {
    return nativeValidity(this.textarea);
  }
  formResetCallback(): void {
    this.value = this.#defaultValue;
    this.resetField();
  }
  formStateRestoreCallback(state: string | null): void {
    this.value = state ?? '';
  }

  #schedule() {
    if (typeof window === 'undefined') return;
    if (!this.#rotating || prefersReducedMotion()) {
      this.#stop();
      return;
    }
    if (this.#timer) return;
    this.#timer = setInterval(() => {
      if (!this.#rotating) return this.#stop();
      this.fading = true;
      this.#fadeTimer = setTimeout(() => {
        this.turn = (this.turn + 1) % this.placeholders.length;
        this.fading = false;
      }, 200);
    }, ROTATE_MS);
  }

  #stop() {
    clearInterval(this.#timer);
    clearTimeout(this.#fadeTimer);
    this.#timer = undefined;
    this.fading = false;
  }

  #resize() {
    const ta = this.textarea;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }

  #onInput = () => {
    this.value = this.textarea!.value;
    this.#resize();
    this.updateValidity();
    this.emitInput<MmValueDetail>({ value: this.value });
  };
  #onChange = () => {
    if (this.value) this.touched = true;
    this.emitChange<MmValueDetail>({ value: this.value });
  };
  #onKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    const sends = this.enterSends ? !e.shiftKey : isModKey(e);
    if (!sends) return;
    e.preventDefault();
    this.#submit();
  };
  #onPanelClick = (e: MouseEvent) => {
    // A click on the panel's padding puts the caret in the text, as a native field would
    if (e.target === e.currentTarget) this.focus();
  };

  #onSuggestions = (e: Event) => {
    const found = (e.target as HTMLSlotElement).assignedElements();
    this.hasSuggestions = found.length > 0;
    // Read the property too: a framework may set `variant` before the suggestion has reflected it,
    // and a row list laid out as lines shrinks each row to its text
    const isRow = (el: Element) => (el as Element & { variant?: string }).variant === 'row' || el.getAttribute('variant') === 'row';
    this.rowed = found.some(isRow);
    if (found.length > MAX_SUGGESTIONS) {
      console.warn(`mm-composer: ${found.length} suggestions is more than people read. Offer ${MAX_SUGGESTIONS} at most, three where you can.`, this);
    }
  };

  #onSuggestion = async (e: CustomEvent<MmSuggestionDetail>) => {
    e.stopPropagation();
    if (this.isDisabled || this.loading) return;
    const value = e.detail.value;
    if (!emit(this, 'mm-suggest', { value } satisfies MmValueDetail, { cancelable: true })) return;
    this.value = value;
    this.updateValidity();
    this.emitInput<MmValueDetail>({ value }, true);
    await this.updateComplete;
    const ta = this.textarea;
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
    // Cleared first so choosing the same idea twice is still announced
    this.announcement = '';
    await this.updateComplete;
    this.announcement = tr('composerSuggestionAdded', 'Idea added');
  };

  #submit = () => {
    if (this.isDisabled || this.loading) return;
    emit(this, 'mm-submit', { value: this.value } satisfies MmValueDetail);
  };

  override render() {
    const disabled = this.isDisabled;
    const invalid = !!this.errorText;
    const rotating = this.#rotating;
    const examples = this.placeholders;
    const spoken = examples[0] ?? this.placeholder;
    const shown = rotating ? (examples[this.turn % examples.length] ?? '') : '';
    const label = this.submitLabel || tr('composerSubmit', 'Send');
    const groupLabel = this.suggestionsLabel || tr('composerSuggestions', 'Ideas');
    return html`<div class="field">
      ${this.renderLabel()}
      <div part="control" class=${classMap({ panel: true, invalid, disabled })} style="--_rows: ${this.rows}" @click=${this.#onPanelClick}>
        <div class=${classMap({ writing: true, rotating })}>
          <textarea
            part="textarea"
            id=${this.ids.control}
            data-anchor
            .value=${live(this.value)}
            rows=${this.rows}
            placeholder=${ifDefined(spoken || undefined)}
            maxlength=${ifDefined(this.maxlength)}
            ?required=${this.required}
            ?disabled=${disabled}
            aria-invalid=${invalid ? 'true' : 'false'}
            aria-describedby=${ifDefined(this.describedBy())}
            aria-keyshortcuts=${this.enterSends ? 'Enter' : 'Control+Enter Meta+Enter'}
            @input=${this.#onInput}
            @change=${this.#onChange}
            @keydown=${this.#onKeydown}
          ></textarea>
          ${rotating ? html`<div class=${classMap({ example: true, fading: this.fading })} aria-hidden="true">${shown}</div>` : nothing}
        </div>
        <div part="bar" class="bar">
          <div class="context"><slot name="footer"></slot></div>
          <div class="send">
            <mm-kbd class="hint" keys=${this.enterSends ? 'enter' : 'mod+enter'} aria-hidden="true"></mm-kbd>
            <mm-button
              part="submit"
              variant="primary"
              ?loading=${this.loading}
              ?disabled=${disabled}
              @click=${this.#submit}
              >${label}</mm-button
            >
          </div>
        </div>
      </div>
      ${this.renderMessages()}
      <div
        part="suggestions"
        class=${classMap({ suggestions: true, has: this.hasSuggestions, rows: this.rowed })}
        role="group"
        aria-label=${groupLabel}
        ?inert=${disabled || this.loading}
        @mm-activate=${this.#onSuggestion}
      >
        <slot name="suggestions" @slotchange=${this.#onSuggestions}></slot>
      </div>
      <div class="visually-hidden" role="status">${this.announcement}</div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-composer': MmComposer;
  }
}
