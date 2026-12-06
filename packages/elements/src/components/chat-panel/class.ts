import { LitElement, css, html, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { base } from '../../core/styles.js';
import { emit } from '../../core/events.js';
import { t } from '../../core/strings.js';
import '@marmotdata/icons/define.js';
import '../button/define.js';

/** Within this many pixels of the end, the log counts as "at the bottom" and follows new content. */
const PIN_SLACK = 40;

/**
 * The chat panel holds a conversation with an agent, such as Marmot's assistant opened from any
 * page: a head with the agent's `smart-toy` icon, its name and a close button, the conversation in
 * a scrolling log, and a composer pinned underneath. Dock it in `mm-app-shell`'s `assistant` slot,
 * where it sits beside the page rather than over it.
 *
 * The conversation is `mm-chat-message`, `mm-chat-step` and `mm-change-request` elements, in the
 * order they happened. The log is a polite live region (`role="log"`), so new messages are
 * announced as they arrive. It follows new content while the person is at the end (within 40px), and
 * stays where it is once they scroll up to read; `scrollToEnd()` brings it back, for example after
 * the person sends a message. While the conversation overflows, the log is a Tab stop so it can be
 * scrolled from the keyboard; otherwise it has `tabindex="-1"`.
 *
 * Put small ghost icon buttons in `actions` (History, New conversation) and the composer in
 * `footer`. The close button and Escape anywhere inside the panel fire `mm-close`; Escape is left
 * alone when something inside has already handled it, such as an open menu. The panel never hides
 * itself: remove it or stop slotting it, and move focus back to whatever opened it.
 *
 * The panel is 26rem wide on `mm-surface` and fills the height of its container; under 720px it
 * takes the full width. There is no width token for it, so `--mm-chat-panel-width` sets it.
 *
 * @tagname mm-chat-panel
 * @summary A conversation with an agent: a head, a scrolling log and a composer.
 * @slot - The conversation: `mm-chat-message`, `mm-chat-step` and `mm-change-request` elements.
 * @slot icon - A leading icon in the head, such as `<mm-icon name="smart-toy">`.
 * @slot actions - Small ghost icon buttons in the head, before Close.
 * @slot footer - The composer, pinned under the log.
 * @csspart panel - The labelled region.
 * @csspart head - The head row.
 * @csspart heading - The heading.
 * @csspart close - The close button.
 * @csspart log - The scrolling conversation.
 * @csspart footer - The area under the log.
 * @cssprop --mm-chat-panel-width - Width of the panel on wide screens. Defaults to 26rem.
 * @fires mm-close - {{}} The close button or Escape asked to close the panel.
 */
export class MmChatPanel extends LitElement {
  static override styles = [
    base,
    css`
      :host {
        display: block;
        inline-size: var(--mm-chat-panel-width, 26rem);
        max-inline-size: 100%;
        block-size: 100%;
        min-block-size: 0;
        background: var(--mm-surface);
        color: var(--mm-text);
        font: var(--text-dense);
      }
      @media (max-width: 719.98px) {
        :host {
          inline-size: 100%;
        }
      }
      .panel {
        display: flex;
        flex-direction: column;
        block-size: 100%;
        min-block-size: 0;
      }
      .head {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        flex: none;
        min-block-size: calc(var(--mm-control, var(--control-h)) + var(--space-4));
        padding-block: var(--space-2);
        padding-inline: var(--space-4) var(--space-2);
        border-block-end: 1px solid var(--mm-rule);
      }
      .icon {
        display: inline-flex;
        flex: none;
        color: var(--mm-text-2);
      }
      .heading {
        flex: 1;
        min-inline-size: 0;
        margin: 0;
        font: var(--text-panel-title);
        color: var(--mm-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        flex: none;
      }
      .log {
        flex: 1;
        min-block-size: 0;
        overflow: auto;
        overscroll-behavior: contain;
        /* The panel keeps the reader at the end itself; the browser's anchoring would fight it. */
        overflow-anchor: none;
      }
      .log:focus-visible {
        outline-offset: calc(-1 * var(--mm-focus-ring-width, 2px));
      }
      .content {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
        padding: var(--space-4);
      }
      .footer {
        flex: none;
        padding: var(--space-3) var(--space-4) var(--space-4);
        border-block-start: 1px solid var(--mm-rule);
      }
    `,
  ];

  /** The agent's name, shown in the head ("Marmot"). Long names are cut short with an ellipsis. */
  @property() accessor heading = '';
  /** Accessible name of the panel. Defaults to `heading`. */
  @property() accessor label = '';
  /** Outline level of the heading, 1 to 6. */
  @property({ type: Number }) accessor level = 2;

  @state() accessor #slotted = new Set<string>();

  @query('.log') accessor #log!: HTMLElement | null;
  @query('.content') accessor #content!: HTMLElement | null;

  #pinned = true;
  #ro?: ResizeObserver;

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#ro?.disconnect();
    this.#ro = undefined;
  }

  protected override firstUpdated(): void {
    this.#observe();
    this.scrollToEnd();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && typeof window !== 'undefined') {
      // Read light DOM once before the first render, so the head and footer are right first time.
      const next = new Set<string>();
      for (const name of ['icon', 'actions', 'footer']) if (this.querySelector(`:scope > [slot="${name}"]`)) next.add(name);
      this.#slotted = next;
    }
    super.willUpdate(changed);
  }

  /** True while the log is at (or within 40px of) its end, so new content keeps it there. */
  get atEnd(): boolean {
    return this.#pinned;
  }

  /** Scrolls the conversation to its end and keeps following new content from there. */
  scrollToEnd(): void {
    this.#pinned = true;
    const log = this.#log;
    if (log) log.scrollTop = log.scrollHeight;
  }

  #observe() {
    if (typeof ResizeObserver === 'undefined' || this.#ro) return;
    // The content wrapper grows as messages arrive or stream in; the log changes size with the panel.
    this.#ro = new ResizeObserver(() => {
      if (this.#pinned) this.scrollToEnd();
      this.#syncTabStop();
    });
    if (this.#content) this.#ro.observe(this.#content);
    if (this.#log) this.#ro.observe(this.#log);
  }

  /**
   * A log that overflows is a Tab stop, so people can scroll the history with the keyboard even when
   * no message holds a link or button. One that fits keeps `tabindex="-1"`, so Firefox adds no empty
   * stop before the composer.
   */
  #syncTabStop() {
    const log = this.#log;
    if (log) log.tabIndex = log.scrollHeight > log.clientHeight + 1 ? 0 : -1;
  }

  #onScroll = () => {
    const log = this.#log;
    if (!log) return;
    this.#pinned = log.scrollHeight - log.scrollTop - log.clientHeight <= PIN_SLACK;
  };

  #onKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
    e.preventDefault();
    this.#close();
  };

  #close() {
    emit(this, 'mm-close', {});
  }

  #onSlot = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    const next = new Set(this.#slotted);
    if (slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim())) next.add(slot.name);
    else next.delete(slot.name);
    this.#slotted = next;
  };

  override render() {
    const level = Math.min(6, Math.max(1, Math.round(this.level) || 2));
    return html`<section part="panel" class="panel" aria-label=${this.label || this.heading || t('assistant')}>
      <div part="head" class="head">
        <span class="icon" ?hidden=${!this.#slotted.has('icon')}><slot name="icon" @slotchange=${this.#onSlot}></slot></span>
        <div part="heading" class="heading" role="heading" aria-level=${level}>${this.heading}</div>
        <div class="actions" ?hidden=${!this.#slotted.has('actions')}><slot name="actions" @slotchange=${this.#onSlot}></slot></div>
        <mm-button part="close" variant="ghost" icon="close" label=${t('close')} @click=${this.#close}></mm-button>
      </div>
      <div part="log" class="log" role="log" aria-live="polite" aria-label=${t('chatConversation')} tabindex="-1" @scroll=${this.#onScroll}>
        <div class="content"><slot></slot></div>
      </div>
      <div part="footer" class="footer" ?hidden=${!this.#slotted.has('footer')}><slot name="footer" @slotchange=${this.#onSlot}></slot></div>
    </section>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-chat-panel': MmChatPanel;
  }
}
