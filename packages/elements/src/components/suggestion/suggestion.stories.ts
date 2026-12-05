import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/suggestion.js';
import '@marmotdata/icons/define.js';
import type { MmSuggestion } from './class.js';

type Args = { text: string; provider: string; icon: string; disabled: boolean };

const onActivate = fn();

const meta: Meta<Args> = {
  title: 'Components/Forms/Suggestion',
  component: 'mm-suggestion',
  args: { text: 'When a pod crash loops, find out why and propose a restart', provider: 'kubernetes', icon: '', disabled: false },
  render: (a) =>
    html`<div style="max-width:560px">
      <mm-suggestion
        provider=${a.provider}
        icon=${a.icon}
        ?disabled=${a.disabled}
        @mm-activate=${(e: CustomEvent<{ value: string }>) => onActivate(e.detail.value)}
        >${a.text}</mm-suggestion
      >
    </div>`,
  parameters: {
    usage: {
      html: `<mm-composer label="What should it do?" placeholder="Describe the job and when it should run" submit-label="Draft task">
  <mm-suggestion slot="suggestions" provider="kubernetes">When a pod crash loops, find out why and propose a restart</mm-suggestion>
</mm-composer>`,
      react: `import { MmComposer, MmSuggestion } from '@marmotdata/react';

<MmComposer label="What should it do?" submitLabel="Draft task">
  <MmSuggestion slot="suggestions" provider="kubernetes">When a pod crash loops, find out why and propose a restart</MmSuggestion>
</MmComposer>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/composer.js';
</script>

<mm-composer label="What should it do?" submit-label="Draft task">
  {#each ideas as idea (idea.text)}
    <mm-suggestion slot="suggestions" provider={idea.provider}>{idea.text}</mm-suggestion>
  {/each}
</mm-composer>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const suggestion = (root: HTMLElement) => root.querySelector('mm-suggestion') as MmSuggestion;
const button = (root: HTMLElement) => suggestion(root).shadowRoot!.querySelector('button')!;

export const Default: Story = {};
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(button(canvasElement));
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    onActivate.mockClear();
    await expect(button(canvasElement)).toBeDisabled();
    await userEvent.click(suggestion(canvasElement), { pointerEventsCheck: 0 });
    await expect(onActivate).not.toHaveBeenCalled();
  },
};
export const WithIcon: Story = { name: 'With an icon', args: { provider: '', icon: 'schema', text: 'Every Monday, list the busiest tables with no description' } };
export const NoMark: Story = { name: 'Without a mark', args: { provider: '', text: 'Every Monday, list the busiest tables with no description' } };
export const LongSentence: Story = {
  name: 'Long sentence wraps',
  render: (a) => html`<div style="width:280px">${meta.render!({ ...a, text: 'Every weekday at 09:00, check orders_daily and customers_dim loaded overnight, then post a short report to #data-quality' }, {} as never)}</div>`,
};
export const WithProviders: Story = {
  name: 'With provider logos',
  render: () => html`<div style="display:grid;gap:var(--space-1);max-width:560px">
    <mm-suggestion provider="kubernetes">When a pod crash loops, find out why and propose a restart</mm-suggestion>
    <mm-suggestion provider="grafana">Every morning, summarise yesterday's error logs</mm-suggestion>
    <mm-suggestion provider="github">Every Friday, summarise the pull requests merged this week</mm-suggestion>
  </div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { text: 'كل يوم اثنين، اعرض طلبات السحب التي تنتظر المراجعة', provider: 'github' } };
export const Keyboard: Story = {
  name: 'Keyboard: Enter and Space choose it',
  play: async ({ canvasElement }) => {
    onActivate.mockClear();
    await tab();
    await press('{Enter}');
    await press(' ');
    await expect(onActivate).toHaveBeenCalledTimes(2);
    await expect(onActivate).toHaveBeenLastCalledWith('When a pod crash loops, find out why and propose a restart');
    await expect(deepActive()).toBe(button(canvasElement));
  },
};
const rows = [
  { provider: 'github', meta: 'Every Monday', text: 'List pull requests waiting for review', value: 'Every Monday, list pull requests waiting for review' },
  { provider: '', icon: 'schema', meta: 'When a schema changes', text: 'Tell me what changed', value: "When a table's schema changes, tell me what changed" },
  { provider: '', icon: 'history', meta: 'When a run fails', text: 'Explain what went wrong', value: 'When a pipeline run fails, explain what went wrong' },
];
const rowList = () => html`<div style="display:grid;max-width:720px">
  ${rows.map(
    (c) => html`<mm-suggestion
      variant="row"
      provider=${c.provider}
      icon=${c.icon ?? ''}
      meta=${c.meta}
      value=${c.value}
      @mm-activate=${(e: CustomEvent<{ value: string }>) => onActivate(e.detail.value)}
      >${c.text}</mm-suggestion
    >`,
  )}
</div>`;
export const Rows: Story = {
  name: 'Rows',
  render: rowList,
  play: async ({ canvasElement }) => {
    onActivate.mockClear();
    await tab();
    await press('{Enter}');
    // A row shows the job and when it runs apart, and writes the whole sentence
    await expect(onActivate).toHaveBeenLastCalledWith(rows[0]!.value);
    await expect(deepActive()).toBe(button(canvasElement));
    await expect(button(canvasElement)).toHaveTextContent('Every Monday');
  },
};
export const BothThemes: Story = {
  render: (a) =>
    themes(html`<div style="display:grid;gap:var(--space-1);max-width:560px">
      ${meta.render!(a, {} as never)} ${meta.render!({ ...a, provider: '', icon: 'schema', text: 'When a table schema changes, tell me what changed' }, {} as never)}
      ${meta.render!({ ...a, disabled: true }, {} as never)} ${rowList()}
    </div>`),
};
