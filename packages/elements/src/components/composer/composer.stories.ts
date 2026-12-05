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

const ideas = [
  { provider: 'kubernetes', text: 'When a pod crash loops, find out why and propose a restart' },
  { provider: 'grafana', text: "Every morning, summarise yesterday's error logs" },
  { provider: 'github', text: 'Every Friday, summarise the pull requests merged this week' },
];
const suggestions = html`${ideas.map((i) => html`<mm-suggestion slot="suggestions" provider=${i.provider}>${i.text}</mm-suggestion>`)}`;

const onSubmit = fn();
const onSuggest = fn();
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
      html: `<mm-composer label="What should it do?" hide-label placeholder="Describe the job and when it should run" submit-label="Draft task">
  <span slot="footer">Marmot can use <mm-provider-logo provider="kubernetes" size="16" label="Kubernetes"></mm-provider-logo></span>
  <mm-suggestion slot="suggestions" provider="kubernetes">When a pod crash loops, find out why and propose a restart</mm-suggestion>
</mm-composer>`,
      react: `import { MmComposer } from '@marmotdata/react';

<MmComposer label="What should it do?" hideLabel submitLabel="Draft task" placeholder="Describe the job and when it should run" onMmSubmit={(e) => draft(e.detail.value)}>
  <span slot="footer">Marmot can use …</span>
  <MmSuggestion slot="suggestions" provider="kubernetes">When a pod crash loops, find out why and propose a restart</MmSuggestion>
</MmComposer>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/composer.js';
</script>

<mm-composer label="What should it do?" hide-label submit-label="Draft task" placeholder="Describe the job and when it should run"
  onmm-input={(e) => (description = e.detail.value)} onmm-submit={(e) => draft(e.detail.value)}>
  <span slot="footer">Marmot can use …</span>
  {#each ideas as idea (idea.text)}
    <mm-suggestion slot="suggestions" provider={idea.provider}>{idea.text}</mm-suggestion>
  {/each}
</mm-composer>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

function WithSuggestionsRender() {
  return (a: Args) => html`<div style="max-width:720px">
    <mm-composer label=${a.label} hide-label placeholder="Describe the job and when it should run" submit-label="Draft task" ?loading=${a.loading}
      >${footer}${suggestions}</mm-composer
    >
  </div>`;
}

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
export const WithSuggestions: Story = {
  name: 'With suggestions',
  render: (a) => html`<div style="max-width:720px">
    <mm-composer
      label=${a.label}
      hide-label
      placeholder="Describe the job and when it should run"
      submit-label="Draft task"
      ?loading=${a.loading}
      @mm-suggest=${(e: CustomEvent<{ value: string }>) => onSuggest(e.detail.value)}
      @mm-submit=${(e: CustomEvent<{ value: string }>) => onSubmit(e.detail.value)}
      >${footer}${suggestions}</mm-composer
    >
  </div>`,
  play: async ({ canvasElement }) => {
    onSuggest.mockClear();
    onSubmit.mockClear();
    const el = composer(canvasElement);
    await el.updateComplete;
    const group = el.shadowRoot!.querySelector('[part="suggestions"]')!;
    await expect(group).toHaveAttribute('role', 'group');
    await expect(group).toHaveAttribute('aria-label', 'Ideas');
    // Tab past the box and Draft task to the first idea, then choose it from the keyboard
    await tab();
    await tab();
    await tab();
    await press('{Enter}');
    await expect(onSuggest).toHaveBeenCalledWith(ideas[0]!.text);
    await waitFor(() => expect(deepActive()).toBe(textarea(canvasElement)));
    await expect(el.value).toBe(ideas[0]!.text);
    // The caret lands at the end, so the person can carry on writing; it never sends
    await expect(textarea(canvasElement).selectionStart).toBe(ideas[0]!.text.length);
    await expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(el.shadowRoot!.querySelector('[role="status"]')).toHaveTextContent('Idea added'));
  },
};
export const SuggestionClick: Story = {
  name: 'A click on a suggestion fills the box',
  render: WithSuggestionsRender(),
  play: async ({ canvasElement }) => {
    const el = composer(canvasElement);
    await el.updateComplete;
    const second = canvasElement.querySelectorAll('mm-suggestion')[1]!;
    await userEvent.click(second.shadowRoot!.querySelector('button')!);
    await expect(el.value).toBe(ideas[1]!.text);
    await waitFor(() => expect(deepActive()).toBe(textarea(canvasElement)));
  },
};
export const SuggestionCancelled: Story = {
  name: 'Cancelling mm-suggest leaves the box alone',
  render: () => html`<div style="max-width:720px">
    <mm-composer label="What should it do?" hide-label submit-label="Draft task" @mm-suggest=${(e: Event) => e.preventDefault()}
      >${suggestions}</mm-composer
    >
  </div>`,
  play: async ({ canvasElement }) => {
    const el = composer(canvasElement);
    await el.updateComplete;
    await userEvent.click(canvasElement.querySelector('mm-suggestion')!.shadowRoot!.querySelector('button')!);
    await expect(el.value).toBe('');
  },
};
export const SuggestionsWhileLoading: Story = {
  name: 'Suggestions rest while loading',
  args: { loading: true },
  render: WithSuggestionsRender(),
  play: async ({ canvasElement }) => {
    const el = composer(canvasElement);
    await el.updateComplete;
    await expect(el.shadowRoot!.querySelector('[part="suggestions"]')).toHaveAttribute('inert');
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
  render: (a) => html`<div style="width:320px">${WithSuggestionsRender()(a)}</div>`,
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
const heroRows = [
  { provider: 'github', meta: 'Every Monday', text: 'List pull requests waiting for review', value: 'Every Monday, list pull requests waiting for review' },
  { icon: 'schema', meta: 'When a schema changes', text: 'Tell me what changed', value: "When a table's schema changes, tell me what changed" },
  { icon: 'history', meta: 'When a run fails', text: 'Explain what went wrong', value: 'When a pipeline run fails, explain what went wrong' },
];
function LeadRender() {
  return (a: Args) => html`<div style="max-width:720px">
    <mm-composer
      label="What should it take care of?"
      placeholder="Say what to check, when it runs and where the result goes"
      submit-label="Draft task"
      ?loading=${a.loading}
      @mm-suggest=${(e: CustomEvent<{ value: string }>) => onSuggest(e.detail.value)}
      ><mm-button slot="footer" variant="text">Set up manually</mm-button>${heroRows.map(
        (c) => html`<mm-suggestion slot="suggestions" variant="row" provider=${c.provider ?? ''} icon=${c.icon ?? ''} meta=${c.meta} value=${c.value}
          >${c.text}</mm-suggestion
        >`,
      )}</mm-composer
    >
  </div>`;
}
export const Lead: Story = {
  name: 'Leading its page, with rows',
  render: (a) => LeadRender()(a),
  play: async ({ canvasElement }) => {
    onSuggest.mockClear();
    const el = composer(canvasElement);
    await el.updateComplete;
    const group = el.shadowRoot!.querySelector('[part="suggestions"]')!;
    await expect(group).toHaveAttribute('aria-label', 'Ideas');
    await expect(group).toHaveClass('rows');
    // Rows span the box's full width
    const panel = el.shadowRoot!.querySelector('[part="control"]')!;
    const row = canvasElement.querySelector('mm-suggestion')!;
    await expect(Math.round(row.getBoundingClientRect().width)).toBe(Math.round(panel.getBoundingClientRect().width));
    await tab();
    await tab();
    await tab();
    await tab();
    await press('{Enter}');
    await expect(onSuggest).toHaveBeenCalledWith(heroRows[0]!.value);
    await waitFor(() => expect(deepActive()).toBe(textarea(canvasElement)));
    await expect(el.value).toBe(heroRows[0]!.value);
  },
};
export const BothThemes: Story = {
  render: (a) =>
    themes(html`<div style="display:grid;gap:var(--space-4);max-width:640px">
      ${meta.render!({ ...a, value: '' }, {} as never)} ${meta.render!({ ...a, value: 'Check Flux every morning.', loading: true }, {} as never)}
      ${meta.render!({ ...a, error: 'Say what the task should do.' }, {} as never)} ${WithSuggestionsRender()(a)} ${LeadRender()(a)}
    </div>`),
};
