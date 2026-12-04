import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import { deepActive, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/date-field.js';

type Args = { label: string; help: string; error: string; value: string; min: string; zone: string; required: boolean; disabled: boolean };

const meta: Meta<Args> = {
  title: 'Components/Forms/Date and time field',
  component: 'mm-date-time-field',
  args: { label: 'Run at', help: '', error: '', value: '2026-12-04T09:30', min: '2026-12-03T00:00', zone: 'UTC', required: false, disabled: false },
  render: (a) => html`<div style="max-width:280px">
    <mm-date-time-field
      label=${a.label}
      help=${a.help}
      error=${a.error}
      value=${a.value}
      min=${a.min}
      zone=${a.zone}
      ?required=${a.required}
      ?disabled=${a.disabled}
    ></mm-date-time-field>
  </div>`,
  parameters: {
    usage: {
      html: `<mm-date-time-field name="runAt" label="Run at" zone="UTC" value="2026-12-04T09:30"></mm-date-time-field>`,
      react: `import { MmDateTimeField } from '@marmotdata/react';

<MmDateTimeField name="runAt" label="Run at" zone="UTC" value={value}
  onMmChange={(e) => setValue(e.detail.value)} />`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/date-field.js';
  let value = $state('2026-12-04T09:30');
</script>

<!-- value is always ISO 8601 ("2026-12-04T09:30"); the browser shows it in the reader's locale. -->
<mm-date-time-field label="Run at" zone="UTC" {value} onmm-input={(e) => (value = e.detail.value)}></mm-date-time-field>`,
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
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-date-time-field')!.shadowRoot!.querySelector('input'));
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { error: 'Choose a time from now onwards.' } };
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () => html`<div style="width:160px"><mm-date-time-field label="When the access grant for support-triage-agent expires" zone="Europe/London" value="2026-12-04T09:30"></mm-date-time-field></div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { label: 'وقت التشغيل' } };
export const BothThemes: Story = {
  render: () =>
    themes(html`<div style="display:grid;gap:var(--space-4);max-width:280px">
      <mm-date-time-field label="Run at" zone="UTC" value="2026-12-04T09:30"></mm-date-time-field>
      <mm-date-time-field label="Run at" required error="Choose a time from now onwards."></mm-date-time-field>
      <mm-date-time-field label="Run at" value="2026-12-04T09:30" disabled></mm-date-time-field>
    </div>`),
};
