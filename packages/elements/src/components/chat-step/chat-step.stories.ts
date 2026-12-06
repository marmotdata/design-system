import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn } from 'storybook/test';
import { click, deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/chat-step.js';
import '@marmotdata/elements/code-sample.js';
import type { MmChatStep } from './class.ts';

type Args = { state: 'running' | 'done' | 'failed'; text: string };

const onToggle = fn();

const column = (content: unknown) => html`<div style="inline-size:26rem;max-inline-size:100%;display:grid;gap:var(--space-1);padding:var(--space-4);background:var(--mm-surface)">${content}</div>`;

const query = `search("orders", type = "Table", provider = "postgresql")`;

const meta: Meta<Args> = {
  title: 'Components/Status/Chat step',
  component: 'mm-chat-step',
  args: { state: 'done', text: 'Searched the catalog' },
  argTypes: { state: { control: 'inline-radio', options: ['running', 'done', 'failed'] }, text: { name: 'text (slot)' } },
  render: (a) => column(html`<mm-chat-step state=${a.state}>${a.text}</mm-chat-step>`),
  parameters: {
    usage: {
      html: `<mm-chat-step>Searched the catalog</mm-chat-step>
<mm-chat-step state="running">Reading orders_daily</mm-chat-step>
<mm-chat-step state="failed">
  Couldn't read the lineage
  <mm-code-sample slot="detail" language="json" wrap code='{"mrn":"mrn://postgresql/table/shop.public.orders"}'></mm-code-sample>
</mm-chat-step>`,
      react: `import { MmChatStep, MmCodeSample } from '@marmotdata/react';

<MmChatStep state={step.state}>
  {step.label}
  <MmCodeSample slot="detail" language="json" wrap code={JSON.stringify(step.input, null, 2)} />
</MmChatStep>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/chat-step.js';
  import '@marmotdata/elements/code-sample.js';
  let { step } = $props();
</script>

<mm-chat-step state={step.state}>
  {step.label}
  <mm-code-sample slot="detail" language="json" wrap code={JSON.stringify(step.input, null, 2)}></mm-code-sample>
</mm-chat-step>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const step = (root: HTMLElement, i = 0) => root.querySelectorAll('mm-chat-step')[i] as MmChatStep;

export const Done: Story = {
  play: async ({ canvasElement }) => {
    const s = step(canvasElement);
    await s.updateComplete;
    // Finished steps carry no word and no button.
    await expect(s.shadowRoot!.querySelector('button')).toBeNull();
    await expect(s.shadowRoot!.querySelector('mm-icon')).toHaveAttribute('name', 'check');
  },
};
export const Running: Story = {
  args: { state: 'running', text: 'Reading the lineage of customers_dim' },
  play: async ({ canvasElement }) => {
    const s = step(canvasElement);
    await s.updateComplete;
    await expect(s.shadowRoot!.querySelector('.spinner')).toBeTruthy();
    await expect(s.shadowRoot!.querySelector('.visually-hidden')).toHaveTextContent('In progress');
  },
};
export const Failed: Story = {
  args: { state: 'failed', text: "Couldn't read the lineage of customers_dim" },
  play: async ({ canvasElement }) => {
    const s = step(canvasElement);
    await s.updateComplete;
    // Crimson is never alone: an error icon and the word.
    await expect(s.shadowRoot!.querySelector('mm-icon')).toHaveAttribute('name', 'error');
    await expect(s.shadowRoot!.querySelector('.failed')).toHaveTextContent('Failed');
  },
};

export const Steps: Story = {
  name: 'Steps in a turn',
  render: () =>
    column(html`<mm-chat-step>Searched the catalog</mm-chat-step>
      <mm-chat-step>Read orders_daily</mm-chat-step>
      <mm-chat-step state="failed">Couldn't read the lineage of customers_dim</mm-chat-step>
      <mm-chat-step state="running">Reading the owners of shop.orders.v2</mm-chat-step>`),
};

export const WithDetail: Story = {
  name: 'With raw input folded away',
  render: () =>
    column(html`<mm-chat-step @mm-toggle=${(e: CustomEvent<{ open: boolean }>) => onToggle(e.detail.open)}>
      Searched the catalog
      <mm-code-sample slot="detail" language="text" wrap code=${query}></mm-code-sample>
    </mm-chat-step>`),
  play: async ({ canvasElement }) => {
    onToggle.mockClear();
    const s = step(canvasElement);
    await s.updateComplete;
    const button = s.shadowRoot!.querySelector('button')!;
    const detail = s.shadowRoot!.querySelector('.detail') as HTMLElement;
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(detail).toHaveAttribute('hidden');
    await click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(detail).not.toHaveAttribute('hidden');
    await expect(onToggle).toHaveBeenLastCalledWith(true);
  },
};

export const Keyboard: Story = {
  name: 'Keyboard: Enter and Space show and hide the detail',
  render: WithDetail.render,
  play: async ({ canvasElement }) => {
    onToggle.mockClear();
    const s = step(canvasElement);
    await s.updateComplete;
    const button = s.shadowRoot!.querySelector('button')!;
    await tab();
    await expect(deepActive()).toBe(button);
    await press('{Enter}');
    await expect(s.open).toBe(true);
    await press('{Space}');
    await expect(s.open).toBe(false);
    await expect(onToggle).toHaveBeenCalledTimes(2);
  },
};

export const LongLabel: Story = {
  name: 'Long label wraps',
  args: { text: 'Read mrn://postgresql/table/shop.public.orders_daily_by_region_and_channel_v2 and its 48 columns' },
  play: async ({ canvasElement }) => {
    const s = step(canvasElement);
    await expect(s.scrollWidth).toBeLessThanOrEqual(s.clientWidth + 1);
  },
};

export const Hover: Story = { parameters: { pseudo: { hover: true } }, render: WithDetail.render };
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, render: Steps.render };
export const Peat: Story = { name: 'Peat theme', parameters: { theme: 'dark' }, render: Steps.render };
export const BothThemes: Story = { render: () => themes(Steps.render!({} as Args, {} as never)) };
