import { LitElement, css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { base, visuallyHidden } from '../../core/styles.js';
import { t } from '../../core/strings.js';
import { prefersReducedMotion } from '../../core/platform.js';
import '../tag/define.js';

/**
 * One message in a conversation with an agent, inside `mm-chat-panel`. What the person wrote sits
 * at the end of the line on a sunken ground, up to 85% of the width, with their line breaks kept.
 * The agent's reply is plain text across the full width in the text face: no bubble and no avatar,
 * because the panel's head already says who is answering.
 *
 * Messages are light DOM, so the app renders the agent's Markdown itself and puts it inside an
 * element with the `mm-prose mm-prose-compact` classes from `@marmotdata/css`: dense type, a tight
 * rhythm, no outer margins and no 72ch measure, so it sits well in a 26rem panel. Person messages
 * are plain text.
 *
 * `streaming` shows a quiet pulsing dot after the text while the reply is still arriving, and marks
 * the message busy so screen readers hear it once it is complete. The pulse stops under reduced
 * motion.
 *
 * `generated` adds the small "Generated" tag under an agent's reply. Inside the agent's own panel
 * every reply is the agent's and the head says so, so leave it off there. Set it where the agent's
 * words stand among content people wrote or the system recorded: a reply quoted in a task, a
 * summary placed on a page, a message shown in someone else's history. Never use a sparkle.
 *
 * Screen readers hear who wrote each message first: "You" for the person, and `author` (or
 * "Assistant") for the agent.
 *
 * @tagname mm-chat-message
 * @summary One message from a person or an agent in a conversation.
 * @slot - The message. For an agent's reply, rendered Markdown inside `<div class="mm-prose mm-prose-compact">`.
 * @csspart message - The message wrapper (the bubble for a person).
 * @csspart content - The text.
 * @csspart indicator - The dot shown while `streaming`.
 * @csspart tag - The "Generated" tag.
 */
export class MmChatMessage extends LitElement {
  static override styles = [
    base,
    visuallyHidden,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        min-inline-size: 0;
        color: var(--mm-text);
        font: var(--text-dense);
      }
      :host([from='person']) {
        align-items: flex-end;
      }
      .message {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      :host([from='person']) .message {
        max-inline-size: 85%;
        padding: var(--space-2) var(--space-3);
        background: var(--mm-sunken);
        border-radius: var(--radius-md);
      }
      .content {
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      :host([from='person']) .content {
        white-space: pre-wrap;
      }
      .indicator {
        display: block;
        inline-size: 6px;
        block-size: 6px;
        border-radius: 50%;
        background: var(--mm-text-3);
      }
      :host([data-pulse]) .indicator {
        animation: pulse 1200ms var(--mm-ease) infinite;
      }
      @keyframes pulse {
        50% {
          opacity: 0.25;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([data-pulse]) .indicator {
          animation: none;
        }
      }
      .tag {
        display: flex;
      }
    `,
  ];

  /** Who wrote it: `person` or `agent` (default). */
  @property({ reflect: true }) accessor from: 'person' | 'agent' = 'agent';
  /** The agent's name, read to screen readers before its replies ("Marmot"). Defaults to "Assistant". */
  @property() accessor author = '';
  /** The reply is still arriving: shows a quiet live dot and marks the message busy. */
  @property({ type: Boolean, reflect: true }) accessor streaming = false;
  /** Shows the small "Generated" tag under an agent's reply. See the description for when to use it. */
  @property({ type: Boolean, reflect: true }) accessor generated = false;

  #internals = this.attachInternals();

  protected override willUpdate(): void {
    this.#internals.ariaBusy = this.streaming ? 'true' : null;
    const pulse = this.streaming && (typeof window === 'undefined' || !prefersReducedMotion());
    this.toggleAttribute('data-pulse', pulse);
  }

  override render() {
    const agent = this.from !== 'person';
    const who = agent ? this.author || t('chatFromAgent') : t('chatFromPerson');
    return html`<div part="message" class="message">
      <span class="visually-hidden">${who}: </span>
      <div part="content" class="content"><slot></slot></div>
      ${this.streaming ? html`<span part="indicator" class="indicator" aria-hidden="true"></span>` : nothing}
      ${agent && this.generated && !this.streaming ? html`<span class="tag"><mm-tag part="tag" variant="generated"></mm-tag></span>` : nothing}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-chat-message': MmChatMessage;
  }
}
