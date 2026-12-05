import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { base } from '../../core/styles.js';
import { tr } from '../../core/strings.js';
import { emit } from '../../core/events.js';
import type { MmValueDetail } from '../form-field/class.js';
import '../button/define.js';

/**
 * An editable title is a heading the person can rename where it stands, such as a draft's name at
 * the top of the page that reviews it. It reads as an ordinary heading with a small Edit button
 * beside it. The button, or a click on the text, turns the heading into a field of the same size;
 * Enter or leaving the field keeps the new name and fires `mm-change`, and Escape puts the old one
 * back. Focus then returns to the Edit button. An empty title shows its `placeholder` ("Name this task") in the
 * secondary ink on a dashed line, so it reads as something to fill in.
 *
 * @tagname mm-editable-title
 * @summary A heading renamed in place.
 * @csspart heading - The heading.
 * @csspart input - The field shown while editing.
 * @csspart edit - The Edit button.
 * @fires mm-input - {MmValueDetail} On every edit.
 * @fires mm-change - {MmValueDetail} When a new name is kept (Enter or leaving the field). Not fired when Escape cancels or nothing changed.
 */
export class MmEditableTitle extends LitElement {
  static override styles = [
    base,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        min-block-size: var(--mm-control, var(--control-h));
      }
      .heading,
      .input {
        margin: 0;
        font: var(--text-heading);
        letter-spacing: var(--tracking-heading, normal);
        color: var(--mm-text);
      }
      .heading {
        min-width: 0;
        overflow-wrap: break-word;
        cursor: text;
      }
      /* An empty title is an invitation to fill in, not a disabled heading: secondary ink on a dashed line */
      .heading.empty {
        color: var(--mm-text-2);
        text-decoration: underline dashed var(--mm-control-border);
        text-decoration-thickness: 1px;
        text-underline-offset: 0.25em;
      }
      .heading.empty:hover {
        text-decoration-color: var(--mm-text-2);
      }
      :host([disabled]) .heading {
        cursor: default;
      }
      .input {
        all: unset;
        flex: 1;
        min-width: 0;
        font: var(--text-heading);
        letter-spacing: var(--tracking-heading, normal);
        color: var(--mm-text);
        padding-inline: var(--space-2);
        margin-inline: calc(-1 * var(--space-2) - 1px);
        border: 1px solid var(--mm-text);
        border-radius: var(--radius-sm);
        box-shadow: inset 0 0 0 1px var(--mm-text);
        background: var(--mm-surface);
      }
      .input::placeholder {
        color: var(--mm-text-3);
        opacity: 1;
      }
      @media (pointer: coarse) {
        .input {
          font-size: max(16px, 1em);
        }
      }
    `,
  ];

  /** The title. */
  @property() accessor value = '';
  /** Shown in the tertiary ink when the title is empty, and in the field while editing. */
  @property() accessor placeholder = '';
  /** What the title names, such as "Name": the field's accessible name and part of the Edit button's. */
  @property() accessor label = '';
  /** Heading level, 1 to 6. */
  @property({ type: Number }) accessor level = 2;
  /** Maximum length while editing. */
  @property({ type: Number }) accessor maxlength: number | undefined;
  @property({ type: Boolean, reflect: true }) accessor disabled = false;

  @state() private accessor editing = false;
  @state() private accessor draft = '';

  @query('input') private accessor input!: HTMLInputElement | null;
  @query('mm-button') private accessor editButton!: HTMLElement | null;

  #settled = false;

  /** Starts editing, with the text selected. */
  edit(): void {
    if (this.disabled || this.editing) return;
    this.draft = this.value;
    this.#settled = false;
    this.editing = true;
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('editing')) {
      if (this.editing) {
        this.input?.focus();
        this.input?.select();
      } else if (changed.get('editing') === true) {
        // The Edit button is new after editing, so it is focused once it has rendered
        const button = this.editButton as (HTMLElement & { updateComplete?: Promise<unknown> }) | null;
        void (button?.updateComplete ?? Promise.resolve()).then(() => button?.focus());
      }
    }
    if (changed.has('disabled') && this.disabled && this.editing) this.#cancel();
  }

  #commit() {
    if (this.#settled) return;
    this.#settled = true;
    const next = this.draft.trim();
    const changed = next !== this.value;
    this.value = next;
    this.editing = false;
    if (changed) emit(this, 'mm-change', { value: next } satisfies MmValueDetail);
  }

  #cancel() {
    if (this.#settled) return;
    this.#settled = true;
    this.draft = this.value;
    this.editing = false;
  }

  #onInput = (e: Event) => {
    this.draft = (e.target as HTMLInputElement).value;
    emit(this, 'mm-input', { value: this.draft } satisfies MmValueDetail);
  };

  #onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.#commit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.#cancel();
    }
  };

  #heading() {
    const level = Math.min(6, Math.max(1, Math.round(this.level) || 2));
    const empty = !this.value;
    const text = empty ? this.placeholder : this.value;
    const cls = empty ? 'heading empty' : 'heading';
    const onClick = () => this.edit();
    // A static tag per level, since Lit cannot bind a tag name
    switch (level) {
      case 1:
        return html`<h1 part="heading" class=${cls} @click=${onClick}>${text}</h1>`;
      case 3:
        return html`<h3 part="heading" class=${cls} @click=${onClick}>${text}</h3>`;
      case 4:
        return html`<h4 part="heading" class=${cls} @click=${onClick}>${text}</h4>`;
      case 5:
        return html`<h5 part="heading" class=${cls} @click=${onClick}>${text}</h5>`;
      case 6:
        return html`<h6 part="heading" class=${cls} @click=${onClick}>${text}</h6>`;
      default:
        return html`<h2 part="heading" class=${cls} @click=${onClick}>${text}</h2>`;
    }
  }

  override render() {
    const name = this.label || tr('editableTitleName', 'Name');
    if (this.editing) {
      return html`<div class="row">
        <input
          part="input"
          class="input"
          type="text"
          aria-label=${name}
          .value=${live(this.draft)}
          placeholder=${ifDefined(this.placeholder || undefined)}
          maxlength=${ifDefined(this.maxlength)}
          enterkeyhint="done"
          @input=${this.#onInput}
          @keydown=${this.#onKeydown}
          @blur=${() => this.#commit()}
        />
      </div>`;
    }
    return html`<div class="row">
      ${this.#heading()}
      ${this.disabled
        ? nothing
        : html`<mm-button
            part="edit"
            size="sm"
            variant="ghost"
            icon="edit"
            icon-only
            label=${tr('editableTitleEdit', 'Edit {name}', { name: name.toLowerCase() })}
            @click=${() => this.edit()}
          ></mm-button>`}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-editable-title': MmEditableTitle;
  }
}
