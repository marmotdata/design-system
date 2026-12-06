import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import { base, visuallyHidden } from '../../core/styles.js';
import { emit } from '../../core/events.js';
import { t } from '../../core/strings.js';
import { uid } from '../../core/id.js';
import '@marmotdata/icons/define.js';
import '../button/define.js';
import '../status-pill/define.js';
import '../tag/define.js';

export type ChangeRequestState = 'pending' | 'running' | 'done' | 'failed' | 'declined' | 'expired' | 'dismissed';

/**
 * A change an agent asks the person to approve before anything runs: an assistant that wants to
 * update an asset, or a task that wants to restart a pipeline. The heading says what the change is
 * in the system's words ("Update an asset"); the default slot holds the exact request, usually an
 * `mm-disclosure` around an `mm-code-sample`; and the `reason` slot holds the agent's own words,
 * shown quietly with a "Generated" tag so nobody mistakes them for the system's.
 *
 * While `pending` it offers Approve (the primary button) and Decline, firing `mm-approve` and
 * `mm-decline`; the element never changes its own state, so the app sets `state` (and `busy` while
 * the decision is being sent). `expires` is shown as "Waits until …"; pass it already formatted for
 * the reader. A `destructive` change (a removal) says "Wants to remove something", draws its
 * hairline in a quiet crimson and asks for "Approve removal" on a danger button with a delete
 * icon, never a coloured stripe.
 *
 * Once decided, the buttons go and a quiet line says what happened. `done`, `declined` and
 * `dismissed` are plain captions, because they are the expected ends; `running` is a live Running
 * pill; `failed` and `expired` are pills (crimson and neutral) because they need attention. Put the
 * error or any follow-up in `meta`. Changes of state are announced politely, and if focus was on a
 * button that goes away it moves to the request itself, so it is never lost.
 *
 * It is one hairline-bordered block on `mm-surface`, never a card inside a card. A conversation
 * should have at most one pending request at a time, so its Approve is the one primary on screen.
 *
 * @tagname mm-change-request
 * @summary A change an agent asks the person to approve or decline.
 * @slot - The exact request: an `mm-disclosure` around an `mm-code-sample`, or a short description list.
 * @slot kicker - The caption above the heading, if it needs markup. Otherwise use `kicker`.
 * @slot reason - The agent's own words on why, shown as a quiet caption with a "Generated" tag.
 * @slot meta - Extra detail under the decision, such as the error after a failure.
 * @csspart request - The bordered block.
 * @csspart kicker - The caption above the heading.
 * @csspart heading - The heading.
 * @csspart reason - The agent's reason.
 * @csspart body - The request details.
 * @csspart actions - The row of buttons, or the outcome once decided.
 * @csspart approve - The Approve button.
 * @csspart decline - The Decline button.
 * @csspart expires - The "Waits until …" caption.
 * @csspart outcome - The outcome caption or pill.
 * @csspart meta - The `meta` wrapper.
 * @fires mm-approve - {{}} The person approved the change.
 * @fires mm-decline - {{}} The person declined the change.
 */
export class MmChangeRequest extends LitElement {
  static override styles = [
    base,
    visuallyHidden,
    css`
      :host {
        display: block;
        min-inline-size: 0;
        color: var(--mm-text);
        font: var(--text-dense);
      }
      .request {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        padding: var(--space-3);
        background: var(--mm-surface);
        border: 1px solid var(--mm-rule);
        border-radius: var(--radius-md);
      }
      .request:focus-visible {
        outline-offset: 0;
      }
      :host([destructive]) .request {
        /* A quiet crimson hairline: the button's word and icon carry the meaning, this only supports it. */
        border-color: color-mix(in oklab, var(--mm-danger) 45%, var(--mm-rule));
      }
      .kicker {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        font: var(--text-caption);
        color: var(--mm-text-2);
      }
      .kicker mm-icon {
        flex: none;
      }
      .heading {
        margin: 0;
        font: var(--text-panel-title);
        color: var(--mm-text);
        overflow-wrap: break-word;
      }
      .reason {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-1);
        margin: 0;
        padding-inline-start: var(--space-3);
        border-inline-start: 1px solid var(--mm-control-border);
        font: var(--text-caption);
        color: var(--mm-text-2);
        overflow-wrap: anywhere;
      }
      .body {
        min-inline-size: 0;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        margin-block-start: var(--space-1);
      }
      .expires {
        margin-inline-start: auto;
        font: var(--text-caption);
        color: var(--mm-text-2);
        font-variant-numeric: tabular-nums;
      }
      .outcome {
        display: inline-flex;
        align-items: center;
        gap: var(--space-1);
        font: var(--text-caption);
        color: var(--mm-text-2);
      }
      .meta {
        font: var(--text-caption);
        color: var(--mm-text-2);
        overflow-wrap: anywhere;
      }
    `,
  ];

  /** What the change is, in the system's words ("Update an asset"). */
  @property() accessor heading = '';
  /** Outline level of the heading, 1 to 6. */
  @property({ type: Number }) accessor level = 3;
  /** `pending` (default), `running`, `done`, `failed`, `declined`, `expired` or `dismissed`. Set by the app. */
  @property({ reflect: true }) accessor state: ChangeRequestState = 'pending';
  /** The change removes something: crimson hairline, "Wants to remove something" and a danger "Approve removal". */
  @property({ type: Boolean, reflect: true }) accessor destructive = false;
  /** When the request lapses, already formatted for the reader ("16:30", "Friday 14:00"). Shown as "Waits until …" while pending. */
  @property() accessor expires = '';
  /** The decision is being sent: both buttons are disabled. */
  @property({ type: Boolean, reflect: true }) accessor busy = false;
  /** The caption above the heading. Defaults to "Wants to make a change", or "Wants to remove something" when destructive. */
  @property() accessor kicker = '';
  /** The approve button's label. Defaults to "Approve", or "Approve removal" when destructive. */
  @property({ attribute: 'approve-label' }) accessor approveLabel = '';
  /** The decline button's label. Defaults to "Decline". */
  @property({ attribute: 'decline-label' }) accessor declineLabel = '';

  @state() accessor #slotted = new Set<string>();
  @state() accessor #announcement = '';

  #id = uid('change-request');
  #hadFocus = false;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && typeof window !== 'undefined') {
      const next = new Set<string>();
      for (const name of ['reason', 'meta']) if (this.querySelector(`:scope > [slot="${name}"]`)) next.add(name);
      if ([...this.childNodes].some((n) => (n.nodeType === Node.ELEMENT_NODE && !(n as Element).hasAttribute('slot')) || (n.nodeType === Node.TEXT_NODE && n.textContent?.trim())))
        next.add('');
      this.#slotted = next;
    }
    if (changed.has('state') && this.hasUpdated) {
      this.#announcement = this.state === 'pending' ? '' : `${this.heading}: ${this.#word()}`;
      this.#hadFocus = typeof document !== 'undefined' && this.matches(':focus-within');
    }
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('state') && this.#hadFocus && this.state !== 'pending') {
      this.#hadFocus = false;
      // The buttons have gone; keep focus on the request so the person stays where they were.
      if (!this.matches(':focus-within')) this.renderRoot.querySelector<HTMLElement>('.request')?.focus({ preventScroll: true });
    }
  }

  #word(): string {
    switch (this.state) {
      case 'running':
        return t('changeRequestRunning');
      case 'done':
        return t('changeRequestDone');
      case 'failed':
        return t('changeRequestFailed');
      case 'declined':
        return t('changeRequestDeclined');
      case 'expired':
        return t('changeRequestExpired');
      case 'dismissed':
        return t('changeRequestDismissed');
      default:
        return '';
    }
  }

  #onSlot = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    const next = new Set(this.#slotted);
    if (slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim())) next.add(slot.name);
    else next.delete(slot.name);
    this.#slotted = next;
  };

  #approve = () => {
    if (this.busy || this.state !== 'pending') return;
    emit(this, 'mm-approve', {});
  };

  #decline = () => {
    if (this.busy || this.state !== 'pending') return;
    emit(this, 'mm-decline', {});
  };

  #outcome() {
    const word = this.#word();
    switch (this.state) {
      case 'running':
        return html`<mm-status-pill part="outcome" state="running" live>${word}</mm-status-pill>`;
      case 'failed':
        return html`<mm-status-pill part="outcome" state="failed">${word}</mm-status-pill>`;
      case 'expired':
        return html`<mm-status-pill part="outcome" status="neutral" icon="schedule">${word}</mm-status-pill>`;
      case 'done':
        return html`<span part="outcome" class="outcome"><mm-icon name="check" size="16" aria-hidden="true"></mm-icon>${word}</span>`;
      default:
        return html`<span part="outcome" class="outcome">${word}</span>`;
    }
  }

  #actions() {
    if (this.state !== 'pending') return this.#outcome();
    const approve = this.approveLabel || (this.destructive ? t('changeRequestApproveRemoval') : t('changeRequestApprove'));
    return html`<mm-button
        part="approve"
        variant=${this.destructive ? 'danger' : 'primary'}
        icon=${this.destructive ? 'delete' : ''}
        size="sm"
        ?disabled=${this.busy}
        @click=${this.#approve}
        >${approve}</mm-button
      >
      <mm-button part="decline" variant="secondary" size="sm" ?disabled=${this.busy} @click=${this.#decline}
        >${this.declineLabel || t('changeRequestDecline')}</mm-button
      >
      ${this.expires ? html`<span part="expires" class="expires">${t('changeRequestExpires', { time: this.expires })}</span>` : nothing}`;
  }

  override render() {
    const level = Math.min(6, Math.max(1, Math.round(this.level) || 3));
    const kicker = this.kicker || (this.destructive ? t('changeRequestKickerRemoval') : t('changeRequestKicker'));
    return html`<div part="request" class="request" role="group" aria-labelledby="${this.#id}-heading" aria-busy=${this.busy ? 'true' : 'false'} tabindex="-1">
      <div part="kicker" class="kicker">
        <mm-icon name="smart-toy" size="16" aria-hidden="true"></mm-icon>
        <slot name="kicker">${kicker}</slot>
      </div>
      <div part="heading" class="heading" id="${this.#id}-heading" role="heading" aria-level=${level}>${this.heading}</div>
      <div part="reason" class="reason" ?hidden=${!this.#slotted.has('reason')}>
        <span class="visually-hidden">${t('changeRequestReason')}:</span>
        <slot name="reason" @slotchange=${this.#onSlot}></slot>
        <mm-tag variant="generated"></mm-tag>
      </div>
      <div part="body" class="body" ?hidden=${!this.#slotted.has('')}><slot @slotchange=${this.#onSlot}></slot></div>
      <div part="actions" class="actions">${this.#actions()}</div>
      <div part="meta" class="meta" ?hidden=${!this.#slotted.has('meta')}><slot name="meta" @slotchange=${this.#onSlot}></slot></div>
      <div class="visually-hidden" role="status">${this.#announcement}</div>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-change-request': MmChangeRequest;
  }
}
