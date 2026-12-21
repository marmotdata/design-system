import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/date-field.js';
import '@marmotdata/elements/button.js';

type Args = { label: string; help: string; error: string; value: string; min: string; max: string; zone: string; required: boolean; disabled: boolean };

const meta: Meta<Args> = {
  title: 'Components/Forms/Date field',
  component: 'mm-date-field',
  args: { label: 'Keep runs until', help: 'Run history before this day is deleted.', error: '', value: '2026-12-31', min: '2026-12-03', max: '', zone: '', required: false, disabled: false },
  render: (a) => html`<div style="max-width:240px">
    <mm-date-field
      label=${a.label}
      help=${a.help}
      error=${a.error}
      value=${a.value}
      min=${a.min}
      max=${a.max}
      zone=${a.zone}
      ?required=${a.required}
      ?disabled=${a.disabled}
    ></mm-date-field>
  </div>`,
  parameters: {
    usage: {
      html: `<mm-date-field name="until" label="Keep runs until" min="2026-12-03"></mm-date-field>`,
      react: `import { MmDateField } from '@marmotdata/react';

<MmDateField name="until" label="Keep runs until" min="2026-12-03" value={until}
  onMmChange={(e) => setUntil(e.detail.value)} />`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/date-field.js';
  let until = $state('');
</script>

<!-- value is always ISO 8601 ("2026-12-31"); the browser shows it in the reader's locale. -->
<mm-date-field label="Keep runs until" value={until} onmm-change={(e) => (until = e.detail.value)}></mm-date-field>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Empty: Story = { args: { value: '', help: 'Leave empty to keep every run.' } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-date-field')!.shadowRoot!.querySelector('input'));
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { value: '2026-11-01', error: 'Choose a day from today onwards.' } };
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () => html`<div style="width:160px"><mm-date-field label="The day the access grant for support-triage-agent expires" value="2026-12-04"></mm-date-field></div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { label: 'احتفظ بالتشغيلات حتى', help: 'يتم حذف السجل قبل هذا اليوم.' } };
export const All: Story = {
  render: () => html`<div style="display:grid;gap:var(--space-4);max-width:280px">
    <mm-date-field label="Keep runs until" value="2026-12-31"></mm-date-field>
    <mm-time-field label="At" zone="UTC" value="09:00"></mm-time-field>
    <mm-date-time-field label="Run at" zone="UTC" value="2026-12-04T09:30"></mm-date-time-field>
    <mm-date-field label="Expires" required error="Choose when the grant expires."></mm-date-field>
    <mm-time-field label="Window starts" value="02:00" disabled></mm-time-field>
  </div>`,
};
export const BothThemes: Story = { render: () => themes(All.render!({} as Args, {} as never)) };

export const KeyboardEdit: Story = {
  name: 'Keyboard: type and step segments',
  render: () => html`<div style="max-width:200px"><mm-time-field label="At" zone="UTC" value="09:00"></mm-time-field></div>`,
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector('mm-time-field')!;
    const input = el.shadowRoot!.querySelector('input')!;
    const change = fn();
    el.addEventListener('mm-change', change);
    await tab();
    await expect(deepActive()).toBe(input);
    // The hour segment has focus: ArrowUp moves it on by one.
    await press('{ArrowUp}');
    await expect(el.value).toBe('10:00');
    await press('{ArrowDown}{ArrowDown}');
    await expect(el.value).toBe('08:00');
    // One mm-change per step in every browser: WebKit fires native change only on blur.
    await expect(change).toHaveBeenCalledTimes(3);
    // The zone is read with the label, and the picker button stays out of the tab order.
    await expect(el.shadowRoot!.querySelector('label')!.textContent).toContain('(UTC)');
    const picker = el.shadowRoot!.querySelector('button');
    if (picker) await expect(picker).toHaveAttribute('tabindex', '-1');
  },
};

const onSubmit = fn();
export const SubmitsForm: Story = {
  name: 'Submits ISO 8601, validates min and resets with a native form',
  render: () => html`<form
    style="display:grid;gap:var(--space-4);max-width:280px"
    @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      onSubmit(Object.fromEntries(new FormData(e.target as HTMLFormElement)));
    }}
  >
    <mm-date-field name="until" label="Keep runs until" value="2026-12-31" min="2026-12-03"></mm-date-field>
    <mm-time-field name="at" label="At" zone="UTC" value="09:00"></mm-time-field>
    <mm-date-time-field name="runAt" label="Run at" zone="UTC" value="2026-12-04T09:30" required></mm-date-time-field>
    <div><mm-button variant="primary" type="submit">Save schedule</mm-button></div>
  </form>`,
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    const form = canvasElement.querySelector('form')!;
    const date = canvasElement.querySelector('mm-date-field')!;
    const runAt = canvasElement.querySelector('mm-date-time-field')!;
    await tab();
    await press('{Enter}');
    await expect(onSubmit).toHaveBeenCalledWith({ until: '2026-12-31', at: '09:00', runAt: '2026-12-04T09:30' });
    // Before min blocks submission and shows the browser's message inline.
    date.value = '2026-11-01';
    await date.updateComplete;
    onSubmit.mockClear();
    form.requestSubmit();
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(date.matches(':invalid')).toBe(true);
    await date.updateComplete;
    await expect(date.shadowRoot!.querySelector('.error')).not.toBeNull();
    // Required and empty is invalid too.
    form.reset();
    runAt.value = '';
    await runAt.updateComplete;
    await expect(runAt.matches(':invalid')).toBe(true);
    form.reset();
    await expect(date.value).toBe('2026-12-31');
    await expect(Object.fromEntries(new FormData(form))).toEqual({ until: '2026-12-31', at: '09:00', runAt: '2026-12-04T09:30' });
  },
};
