import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import { deepActive, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/date-field.js';

type Args = { label: string; help: string; error: string; value: string; min: string; zone: string; required: boolean; disabled: boolean };

const meta: Meta<Args> = {
  title: 'Components/Forms/Time field',
  component: 'mm-time-field',
  args: { label: 'At', help: '', error: '', value: '09:00', min: '', zone: 'UTC', required: false, disabled: false },
  render: (a) => html`<div style="max-width:200px">
    <mm-time-field
      label=${a.label}
      help=${a.help}
      error=${a.error}
      value=${a.value}
      min=${a.min}
      zone=${a.zone}
      ?required=${a.required}
      ?disabled=${a.disabled}
    ></mm-time-field>
  </div>`,
  parameters: {
    usage: {
      html: `<mm-time-field name="at" label="At" zone="UTC" value="09:00"></mm-time-field>`,
      react: `import { MmTimeField } from '@marmotdata/react';

<MmTimeField name="at" label="At" zone="UTC" value={value}
  onMmChange={(e) => setValue(e.detail.value)} />`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/date-field.js';
  let value = $state('09:00');
</script>

<!-- value is always ISO 8601 ("09:00"); the browser shows it in the reader's locale. -->
<mm-time-field label="At" zone="UTC" {value} onmm-input={(e) => (value = e.detail.value)}></mm-time-field>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Empty: Story = { args: { value: '' } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-time-field')!.shadowRoot!.querySelector('input'));
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { error: 'Enter a time, for example 09:00.' } };
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () => html`<div style="width:160px"><mm-time-field label="The time the nightly orders_daily refresh starts" zone="Europe/London" value="09:00"></mm-time-field></div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { label: 'وقت التشغيل' } };
export const BothThemes: Story = {
  render: () =>
    themes(html`<div style="display:grid;gap:var(--space-4);max-width:200px">
      <mm-time-field label="At" zone="UTC" value="09:00"></mm-time-field>
      <mm-time-field label="At" required error="Enter a time, for example 09:00."></mm-time-field>
      <mm-time-field label="At" value="09:00" disabled></mm-time-field>
    </div>`),
};
