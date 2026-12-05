import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { base, visuallyHidden } from '../../core/styles.js';
import { uid } from '../../core/id.js';
import { tr } from '../../core/strings.js';
import '../copy-button/define.js';

/**
 * A copy value shows a value the person copies somewhere else (an issuer URL, a callback URL, a
 * link code) so it can never be mistaken for a field to fill in. The label sits above in
 * `mm-text-2`; the value is Geist Mono on a tinted ground with no input border, and a click selects
 * all of it. A Copy button with its label sits at the end and confirms with "Copied".
 *
 * Long values wrap so the whole value shows. With `truncate` they stay on one line with an
 * ellipsis; the value then becomes a Tab stop that shows in full on focus, and in full as its
 * tooltip. Use it for any value to copy, never a read-only `mm-text-field`.
 *
 * @tagname mm-copy-value
 * @summary A labelled read-only value with a copy button.
 * @csspart label - The label above the value.
 * @csspart box - The tinted ground holding the value and the button.
 * @csspart value - The value text.
 * @csspart copy - The copy button.
 * @fires mm-copy - {{ value: string }} The value was copied (from the inner `mm-copy-button`).
 */
export class MmCopyValue extends LitElement {
  static override styles = [
    base,
    visuallyHidden,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .wrap {
        display: grid;
        gap: 6px;
        min-width: 0;
      }
      .label {
        font: var(--text-label);
        letter-spacing: var(--tracking-label);
        color: var(--mm-text-2);
      }
      .box {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--space-2);
        min-height: var(--mm-control);
        padding-block: var(--space-1);
        padding-inline: var(--space-3) var(--space-1);
        /* A tinted ground and no border, so it never reads as an input. */
        background: color-mix(in oklab, var(--mm-text) 5%, var(--mm-sunken));
        border-radius: var(--radius-sm);
        min-width: 0;
      }
      .value {
        font: var(--text-mono);
        letter-spacing: var(--tracking-mono, 0);
        color: var(--mm-text);
        overflow-wrap: anywhere;
        user-select: all;
        -webkit-user-select: all;
        min-width: 0;
        border-radius: 2px;
      }
      :host([truncate]) .value {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host([truncate]) .value:focus {
        white-space: normal;
        overflow: visible;
      }
      .empty {
        font: var(--text-dense);
        color: var(--mm-text-2);
        user-select: none;
        -webkit-user-select: none;
      }
    `,
  ];

  /** The label above the value; also the group's accessible name. */
  @property() accessor label = '';
  /** The value to show and copy. */
  @property() accessor value = '';
  /** Hides the label visually; it stays the accessible name. */
  @property({ type: Boolean, reflect: true, attribute: 'hide-label' }) accessor hideLabel = false;
  /** Keeps the value on one line with an ellipsis; it shows in full on focus and as its tooltip. */
  @property({ type: Boolean, reflect: true }) accessor truncate = false;

  #id = uid('mm-copy-value');

  override render() {
    const labelId = `${this.#id}-label`;
    return html`<div class="wrap" role="group" aria-labelledby=${this.label ? labelId : nothing}>
      ${this.label
        ? html`<span id=${labelId} class="label ${this.hideLabel ? 'visually-hidden' : ''}" part="label">${this.label}</span>`
        : nothing}
      <div class="box" part="box">
        ${this.value
          ? html`<span
              class="value"
              part="value"
              dir="ltr"
              translate="no"
              title=${this.truncate ? this.value : nothing}
              tabindex=${this.truncate ? '0' : nothing}
              >${this.value}</span
            >`
          : html`<span class="value empty" part="value">${tr('copyValueEmpty', 'Not available yet')}</span>`}
        <mm-copy-button
          part="copy"
          size="sm"
          icon-only="false"
          .value=${this.value}
          ?disabled=${!this.value}
          label=${tr('copy', 'Copy')}
        ></mm-copy-button>
      </div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-copy-value': MmCopyValue;
  }
}
