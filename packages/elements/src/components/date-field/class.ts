import { css, html, nothing, type PropertyValues } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { tr } from '../../core/strings.js';
import { base } from '../../core/styles.js';
import { MmFieldControl, fieldStyles, nativeValidity, type MmValueDetail } from '../form-field/class.js';
import '@marmotdata/icons/define.js';

type Kind = 'date' | 'time' | 'datetime-local';

/** Whether the engine draws a picker indicator we can replace (Chromium and WebKit). Firefox keeps its own. */
const replaceableIndicator = (): boolean => typeof CSS !== 'undefined' && CSS.supports?.('selector(::-webkit-calendar-picker-indicator)') === true;

/**
 * Shared base for `mm-date-field`, `mm-time-field` and `mm-date-time-field`: a native date or time
 * input in the Marmot field box, so the browser draws the value in the reader's locale and gives
 * its own segment editing and picker. The value is always ISO 8601 whatever the display.
 * @internal
 */
export abstract class MmDateFieldBase extends MmFieldControl {
  static override styles = [
    base,
    fieldStyles,
    css`
      :host {
        display: block;
      }
      .input {
        font-variant-numeric: tabular-nums;
      }
      /* The native segments: keep them in the field's ink, with the selected segment on the neutral selection fill. */
      .input::-webkit-datetime-edit {
        padding: 0;
      }
      .input::-webkit-datetime-edit-fields-wrapper {
        padding: 0;
      }
      .input::-webkit-datetime-edit-text {
        color: var(--mm-text-3);
        padding: 0 1px;
      }
      .input::-webkit-datetime-edit-year-field:focus,
      .input::-webkit-datetime-edit-month-field:focus,
      .input::-webkit-datetime-edit-day-field:focus,
      .input::-webkit-datetime-edit-hour-field:focus,
      .input::-webkit-datetime-edit-minute-field:focus,
      .input::-webkit-datetime-edit-second-field:focus,
      .input::-webkit-datetime-edit-ampm-field:focus {
        background: var(--mm-selected);
        color: var(--mm-text);
        border-radius: 2px;
      }
      /* Replaced by the labelled picker button, which draws the Marmot icon in the field's colours. */
      .input::-webkit-calendar-picker-indicator {
        display: none;
      }
      .input:not(.has-value)::-webkit-datetime-edit {
        color: var(--mm-text-3);
      }
      .zone {
        flex: none;
        color: var(--mm-text-2);
        white-space: nowrap;
      }
    `,
  ];

  /** The value in ISO 8601: `YYYY-MM-DD`, `HH:MM` (or `HH:MM:SS` with a step under a minute), or `YYYY-MM-DDTHH:MM`, with no zone. Empty when unset. The `value` attribute is the default the form resets to. */
  @property() accessor value = '';
  /** Earliest value allowed, in the same ISO 8601 form as `value`. */
  @property() accessor min = '';
  /** Latest value allowed, in the same ISO 8601 form as `value`. */
  @property() accessor max = '';
  /** Granularity: days for dates, seconds for times and date-times (default 60, whole minutes). */
  @property({ type: Number }) accessor step: number | undefined;
  /** The time zone the value is in, shown after it and read with the label, such as `UTC`. The value itself never carries a zone. */
  @property() accessor zone = '';
  @property({ type: Boolean, reflect: true }) accessor readonly = false;
  @property() accessor autocomplete: string | undefined;

  @state() private accessor ownPicker = false;
  @query('input') protected accessor input!: HTMLInputElement | null;

  protected abstract readonly kind: Kind;
  protected abstract pickerLabel(): string;
  protected abstract readonly pickerIcon: string;

  override connectedCallback(): void {
    super.connectedCallback();
    this.ownPicker = replaceableIndicator();
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }
  override blur(): void {
    this.input?.blur();
  }

  /** Opens the browser's date or time picker, where it has one. */
  showPicker(): void {
    if (this.isDisabled || this.readonly) return;
    try {
      this.input?.showPicker();
    } catch {
      // No picker for this type in this browser, or no user activation: the segments still edit.
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('value')) {
      this.setFormValue(this.value || null, this.value);
      this.#committed = this.value;
    }
  }

  protected override computeValidity() {
    return nativeValidity(this.input);
  }

  formResetCallback(): void {
    this.value = this.getAttribute('value') ?? '';
    this.resetField();
  }
  formStateRestoreCallback(state: string | null): void {
    this.value = state ?? '';
  }

  /** The last value emitted as mm-change, or set from outside. */
  #committed = '';

  #onInput = () => {
    this.value = this.input!.value;
    this.updateValidity();
    this.emitInput<MmValueDetail>({ value: this.value });
    // A date input's value is only ever complete or empty, so each input event is a commit.
    // Chromium and Firefox also fire change then; WebKit fires change only on blur.
    this.#commit();
  };
  #onChange = () => {
    this.value = this.input!.value;
    this.#commit();
  };
  #commit() {
    if (this.value === this.#committed) return;
    this.#committed = this.value;
    this.touched = true;
    this.updateValidity();
    this.emitChange<MmValueDetail>({ value: this.value });
  }
  #onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.isComposing && !e.defaultPrevented) this.implicitSubmit();
  };

  override render() {
    const disabled = this.isDisabled;
    const invalid = !!this.errorText;
    const zone = this.zone ? html`<span class="visually-hidden">(${this.zone})</span>` : nothing;
    return html`<div class="field">
      <label part="label" id=${this.ids.label} for=${this.ids.control} class=${classMap({ label: true, 'visually-hidden': this.hideLabel })}
        ><span>${this.label}</span>${zone}${this.renderMarker()}</label
      >
      <div part="control" class=${classMap({ box: true, invalid, disabled })} @click=${(e: Event) => e.target === e.currentTarget && this.input?.focus()}>
        <input
          part="input"
          class=${classMap({ input: true, 'has-value': !!this.value })}
          id=${this.ids.control}
          data-anchor
          type=${this.kind}
          .value=${live(this.value)}
          min=${ifDefined(this.min || undefined)}
          max=${ifDefined(this.max || undefined)}
          step=${ifDefined(this.step)}
          autocomplete=${ifDefined((this.autocomplete as AutoFill | undefined) ?? 'off')}
          ?required=${this.required}
          ?readonly=${this.readonly}
          ?disabled=${disabled}
          aria-invalid=${invalid ? 'true' : 'false'}
          aria-describedby=${ifDefined(this.describedBy())}
          @input=${this.#onInput}
          @change=${this.#onChange}
          @keydown=${this.#onKeydown}
        />
        ${this.zone ? html`<span part="zone" class="zone" aria-hidden="true">${this.zone}</span>` : nothing}
        ${this.ownPicker && !this.readonly
          ? html`<button
              part="picker"
              type="button"
              class="icon-btn"
              tabindex="-1"
              aria-label=${this.pickerLabel()}
              aria-controls=${this.ids.control}
              ?disabled=${disabled}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => this.showPicker()}
            >
              <mm-icon name=${this.pickerIcon}></mm-icon>
            </button>`
          : nothing}
      </div>
      ${this.renderMessages()}
    </div>`;
  }
}

/**
 * Date fields take a calendar day: a retention cut-off, a start date, the day a grant expires. The
 * field is a native date input in the Marmot field box, so the day is written in the reader's own
 * order and language while `value` is always ISO 8601 (`2026-12-03`). Use `mm-date-range-picker`
 * for a time window and `mm-date-time-field` when the time of day matters.
 *
 * Keyboard: the day, month and year are separate segments. Type digits, or use ArrowUp and
 * ArrowDown to change the focused segment and ArrowLeft and ArrowRight (or Tab) to move between
 * them. The calendar button stays out of the tab order, since the keys do the same job; in Firefox
 * the browser's own calendar button is kept. Enter submits the owning form.
 *
 * Form-associated: submits the ISO value under `name`, validates `required`, `min`, `max` and `step`
 * with the browser's localised messages, resets with the form and is disabled by a disabled fieldset.
 *
 * @tagname mm-date-field
 * @summary A calendar day, shown in the reader's locale, valued in ISO 8601.
 * @csspart label - The label.
 * @csspart control - The bordered box.
 * @csspart input - The native date input.
 * @csspart zone - The time zone suffix.
 * @csspart picker - The calendar button.
 * @csspart help - The help line.
 * @csspart error - The error line.
 * @fires mm-input - {MmValueDetail} On every edit that changes the value.
 * @fires mm-change - {MmValueDetail} When a complete value is committed, or cleared.
 * @fires input - Native, composed; on every edit.
 * @fires change - Native, re-dispatched on the host when the value is committed.
 */
export class MmDateField extends MmDateFieldBase {
  protected readonly kind = 'date';
  protected readonly pickerIcon = 'calendar-month';
  protected pickerLabel(): string {
    return tr('chooseDate', 'Choose date');
  }
}

/**
 * Time fields take a time of day: when a daily task runs, the start of a maintenance window. A
 * native time input in the Marmot field box, so the time shows as the reader's locale writes it
 * (24-hour or with AM and PM) while `value` is always ISO 8601 `HH:MM`, or `HH:MM:SS` when `step`
 * is under 60 seconds. Give `zone` when the time is not the reader's local time ("UTC").
 *
 * Keyboard: hours, minutes and the AM/PM marker are separate segments. Type digits, or use ArrowUp
 * and ArrowDown on the focused segment and ArrowLeft and ArrowRight (or Tab) to move between them.
 * Enter submits the owning form.
 *
 * Form-associated: submits the ISO value under `name`, validates `required`, `min`, `max` and
 * `step`, resets with the form and is disabled by a disabled fieldset.
 *
 * @tagname mm-time-field
 * @summary A time of day, shown in the reader's locale, valued in ISO 8601.
 * @csspart label - The label.
 * @csspart control - The bordered box.
 * @csspart input - The native time input.
 * @csspart zone - The time zone suffix.
 * @csspart picker - The clock button.
 * @csspart help - The help line.
 * @csspart error - The error line.
 * @fires mm-input - {MmValueDetail} On every edit that changes the value.
 * @fires mm-change - {MmValueDetail} When a complete value is committed, or cleared.
 * @fires input - Native, composed; on every edit.
 * @fires change - Native, re-dispatched on the host when the value is committed.
 */
export class MmTimeField extends MmDateFieldBase {
  protected readonly kind = 'time';
  protected readonly pickerIcon = 'schedule';
  protected pickerLabel(): string {
    return tr('chooseTime', 'Choose time');
  }
}

/**
 * Date-time fields take one moment: when a one-off task runs, when a grant expires. A native
 * date-time input in the Marmot field box, shown in the reader's locale, with `value` always ISO
 * 8601 without a zone (`2026-12-03T09:00`). The value means wall-clock time in `zone` when given
 * ("UTC"), otherwise the reader's own time; convert it yourself before storing an instant.
 *
 * Keyboard: each part of the date and time is a segment. Type digits, or use ArrowUp and ArrowDown
 * on the focused segment and ArrowLeft and ArrowRight (or Tab) to move between them. Enter submits
 * the owning form.
 *
 * Form-associated: submits the ISO value under `name`, validates `required`, `min`, `max` and
 * `step`, resets with the form and is disabled by a disabled fieldset.
 *
 * @tagname mm-date-time-field
 * @summary A date and time, shown in the reader's locale, valued in ISO 8601.
 * @csspart label - The label.
 * @csspart control - The bordered box.
 * @csspart input - The native date-time input.
 * @csspart zone - The time zone suffix.
 * @csspart picker - The calendar button.
 * @csspart help - The help line.
 * @csspart error - The error line.
 * @fires mm-input - {MmValueDetail} On every edit that changes the value.
 * @fires mm-change - {MmValueDetail} When a complete value is committed, or cleared.
 * @fires input - Native, composed; on every edit.
 * @fires change - Native, re-dispatched on the host when the value is committed.
 */
export class MmDateTimeField extends MmDateFieldBase {
  protected readonly kind = 'datetime-local';
  protected readonly pickerIcon = 'calendar-month';
  protected pickerLabel(): string {
    return tr('chooseDateTime', 'Choose date and time');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mm-date-field': MmDateField;
    'mm-time-field': MmTimeField;
    'mm-date-time-field': MmDateTimeField;
  }
}
