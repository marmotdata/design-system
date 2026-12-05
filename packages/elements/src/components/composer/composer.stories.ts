import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/composer.js';
import '@marmotdata/icons/define.js';
import type { MmComposer } from './class.js';

type Args = { label: string; value: string; placeholder: string; error: string; help: string; loading: boolean; disabled: boolean; hideLabel: boolean };

const examples = [
  'Every morning at 08:00, check Flux, pods and Grafana alerts, then post a short report to #homelab.',
  'When a deployment crash loops, look at its logs and propose a restart.',
  'Every Monday, list tables in shop.public that have not loaded for a week.',
];

const footer = html`<span slot="footer" style="display:inline-flex;align-items:center;gap:var(--space-2)"
  >Marmot can use
  <mm-provider-logo provider="github" size="16" label="GitHub"></mm-provider-logo>
  <mm-provider-logo provider="kubernetes" size="16" label="Kubernetes"></mm-provider-logo>
  <mm-provider-logo provider="grafana" size="16" label="Grafana"></mm-provider-logo>
  <mm-provider-logo provider="discord" size="16" label="Discord"></mm-provider-logo
></span>`;

const onSubmit = fn();
const onInput = fn();

const meta: Meta<Args> = {
  title: 'Components/Forms/Composer',
  component: 'mm-composer',
  args: { label: 'What should it do?', value: '', placeholder: examples[0]!, error: '', help: '', loading: false, disabled: false, hideLabel: true },
  render: (a) =>
    html`<div style="max-width:720px">
      <mm-composer
        label=${a.label}
        value=${a.value}
        placeholder=${a.placeholder}
        error=${a.error}
        help=${a.help}
        submit-label="Draft task"
        ?hide-label=${a.hideLabel}
        ?loading=${a.loading}
        ?disabled=${a.disabled}
        @mm-submit=${(e: CustomEvent<{ value: string }>) => onSubmit(e.detail.value)}
        @mm-input=${(e: CustomEvent<{ value: string }>) => onInput(e.detail.value)}
        >${footer}</mm-composer
      >
    </div>`,
  parameters: {
    usage: {
      html: `<mm-composer label="What should it do?" hide-label submit-label="Draft task">
  <span slot="footer">Marmot can use <mm-provider-logo provider="kubernetes" size="16" label="Kubernetes"></mm-provider-logo></span>
</mm-composer>`,
      react: `import { MmComposer } from '@marmotdata/react';

<MmComposer label="What should it do?" hideLabel submitLabel="Draft task" placeholders={examples} onMmSubmit={(e) => draft(e.detail.value)}>
  <span slot="footer">Marmot can use …</span>
</MmComposer>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/composer.js';
</script>

<mm-composer label="What should it do?" hide-label submit-label="Draft task" placeholders={examples}
  onmm-input={(e) => (description = e.detail.value)} onmm-submit={(e) => draft(e.detail.value)}>
  <span slot="footer">Marmot can use …</span>
</mm-composer>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const composer = (root: HTMLElement) => root.querySelector('mm-composer') as MmComposer;
const textarea = (root: HTMLElement) => composer(root).shadowRoot!.querySelector('textarea')!;

export const Default: Story = {};
export const RotatingExamples: Story = {
  name: 'Examples that take turns',
  render: (a) => html`<div style="max-width:720px">
    <mm-composer label=${a.label} hide-label submit-label="Draft task" .placeholders=${examples}>${footer}</mm-composer>
  </div>`,
  play: async ({ canvasElement }) => {
    const el = composer(canvasElement);
    await el.updateComplete;
    // Only the first example is what assistive technology hears
    await expect(textarea(canvasElement)).toHaveAttribute('placeholder', examples[0]);
    const overlay = el.shadowRoot!.querySelector('.example');
    if (overlay) await expect(overlay).toHaveAttribute('aria-hidden', 'true');
    // Typing stops the examples
    await tab();
    await press('x');
    await waitFor(() => expect(el.shadowRoot!.querySelector('.example')).toBeNull());
  },
};
export const WithText: Story = { args: { value: 'Every morning at 08:00, check Flux, pods and Grafana alerts, then post a short report to #homelab.' } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    const ta = textarea(canvasElement);
    await expect(deepActive()).toBe(ta);
    // One ring: the box's border thickens and the textarea draws none of its own
    await expect(getComputedStyle(ta).outlineStyle).toBe('none');
    const panel = composer(canvasElement).shadowRoot!.querySelector('.panel')!;
    await expect(getComputedStyle(panel).boxShadow).not.toBe('none');
  },
};
export const Loading: Story = { args: { loading: true, value: 'Check Flux every morning.' } };
export const Disabled: Story = {
  args: { disabled: true, value: 'Check Flux every morning.' },
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    await expect(textarea(canvasElement)).toBeDisabled();
    await userEvent.click(composer(canvasElement).shadowRoot!.querySelector('mm-button')!);
    await expect(onSubmit).not.toHaveBeenCalled();
  },
};
export const Error: Story = { args: { error: 'Say what the task should do.' } };
export const Help: Story = { args: { help: 'Times are read in your time zone.' } };
export const VisibleLabel: Story = { name: 'Visible label', args: { hideLabel: false } };
export const Overflowing: Story = {
  name: 'Overflowing content',
  args: {
    value: Array.from({ length: 24 }, (_, i) => `${i + 1}. Check mrn://postgresql/table/shop.public.orders_daily_with_a_very_long_identifier_that_wraps and report.`).join('\n'),
  },
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { label: 'ماذا يجب أن تفعل؟', placeholder: 'كل صباح، تحقق من الجداول.' } };
export const Narrow: Story = {
  name: 'Narrow screen',
  render: (a) => html`<div style="width:320px">${meta.render!(a, {} as never)}</div>`,
};
export const KeyboardSubmit: Story = {
  name: 'Keyboard: Ctrl+Enter or ⌘+Enter sends',
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    onInput.mockClear();
    await tab();
    await press('Check Flux');
    await expect(onInput).toHaveBeenLastCalledWith('Check Flux');
    await press('{Enter}');
    await expect(onSubmit).not.toHaveBeenCalled();
    await press('{Control>}{Enter}{/Control}');
    await press('{Meta>}{Enter}{/Meta}');
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    await expect(onSubmit).toHaveBeenLastCalledWith('Check Flux\n');
  },
};
export const ButtonSubmit: Story = {
  name: 'Keyboard: Tab to the button and press Enter',
  args: { value: 'Check Flux every morning.' },
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    const form = document.createElement('form');
    const submitted = fn();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitted();
    });
    const el = composer(canvasElement);
    el.parentElement!.insertBefore(form, el);
    form.append(el);
    await el.updateComplete;
    await tab();
    await tab();
    await press('{Enter}');
    await expect(onSubmit).toHaveBeenCalledWith('Check Flux every morning.');
    // The composer leaves the page to decide what sending means
    await expect(submitted).not.toHaveBeenCalled();
  },
};
export const BothThemes: Story = {
  render: (a) =>
    themes(html`<div style="display:grid;gap:var(--space-4);max-width:640px">
      ${meta.render!({ ...a, value: '' }, {} as never)} ${meta.render!({ ...a, value: 'Check Flux every morning.', loading: true }, {} as never)}
      ${meta.render!({ ...a, error: 'Say what the task should do.' }, {} as never)}
    </div>`),
};
