import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import { click, deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/button.js';
import '@marmotdata/icons/define.js';

type Args = {
  variant: string;
  size: string;
  icon: string;
  label: string;
  disabled: boolean;
  loading: boolean;
  text: string;
};

const meta: Meta<Args> = {
  title: 'Components/Actions/Button',
  component: 'mm-button',
  args: { variant: 'primary', size: 'md', icon: '', label: '', disabled: false, loading: false, text: 'Run query' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger', 'text'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    text: { name: 'label text (slot)' },
  },
  render: (a) =>
    html`<mm-button
      variant=${a.variant}
      size=${a.size}
      icon=${a.icon}
      label=${a.label}
      ?disabled=${a.disabled}
      ?loading=${a.loading}
      >${a.text}</mm-button
    >`,
  parameters: {
    usage: {
      html: `<mm-button variant="primary" icon="play-arrow">Run query</mm-button>
<mm-button variant="danger" icon="delete">Delete asset</mm-button>
<mm-button variant="ghost" icon="content-copy" label="Copy MRN"></mm-button>`,
      react: `import { MmButton } from '@marmotdata/react';

<MmButton variant="primary" icon="play-arrow" onClick={run}>Run query</MmButton>
<MmButton variant="danger" icon="delete" onClick={confirmDelete}>Delete asset</MmButton>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/button.js';
import '@marmotdata/icons/define.js';
</script>

<mm-button variant="primary" icon="play-arrow" onclick={run}>Run query</mm-button>
<mm-button variant="danger" icon="delete" onclick={confirmDelete}>Delete asset</mm-button>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

export const Primary: Story = { args: { icon: 'play-arrow' } };
export const Secondary: Story = { args: { variant: 'secondary', text: 'Add plugin', icon: 'add' } };
export const Ghost: Story = { args: { variant: 'ghost', text: 'View lineage', icon: 'account-tree' } };
export const Danger: Story = { args: { variant: 'danger', text: 'Delete asset', icon: 'delete' } };
export const Text: Story = {
  name: 'Text: an in-line action such as Show more',
  render: () => {
    const toggle = (e: Event) => {
      const b = e.currentTarget as HTMLElement & { expanded?: string };
      const open = b.expanded !== 'true';
      b.expanded = open ? 'true' : 'false';
      b.textContent = open ? 'Show less' : 'Show 9 more columns';
      (b.closest('div')!.querySelector('#more') as HTMLElement).hidden = !open;
    };
    return html`<div style="display:grid;gap:var(--space-2);justify-items:start;font:var(--text-dense);color:var(--mm-text)">
      <span>order_id, customer_id, placed_at</span>
      <span id="more" hidden>status, currency, total_amount, discount, shipping, tax, updated_at, source, region</span>
      <mm-button variant="text" expanded="false" controls="more" @click=${toggle}>Show 9 more columns</mm-button>
      <mm-button variant="text" size="sm">Show all 12 runs</mm-button>
    </div>`;
  },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector('mm-button')!;
    const inner = btn.shadowRoot!.querySelector('button')!;
    await tab();
    await expect(deepActive()).toBe(inner);
    await press('{Enter}');
    await expect(inner).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelector('#more')).not.toHaveAttribute('hidden');
    await press('{Space}');
    await expect(inner).toHaveAttribute('aria-expanded', 'false');
  },
};
export const ProviderLogo: Story = {
  name: 'Provider logo on a filled button (mono)',
  render: () => html`<div style="display:flex;gap:var(--space-2);flex-wrap:wrap">
    <mm-button variant="primary"><mm-provider-logo slot="icon" provider="github" size="16" mono decorative></mm-provider-logo>Connect to GitHub</mm-button>
    <mm-button variant="secondary"><mm-provider-logo slot="icon" provider="github" size="16" decorative></mm-provider-logo>Open on GitHub</mm-button>
  </div>`,
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector('mm-button')!;
    const logo = btn.querySelector('mm-provider-logo')!;
    await expect(logo).toHaveAttribute('mono');
    const inner = btn.shadowRoot!.querySelector('button')!;
    // The mark takes the button's text colour, whatever colour the artwork carries.
    await new Promise((r) => setTimeout(r, 300));
    const svg = logo.shadowRoot!.querySelector('svg')!;
    await expect(getComputedStyle(svg).color).toBe(getComputedStyle(inner).color);
    const shape = svg.querySelector('path, circle, rect, polygon');
    if (shape) await expect(getComputedStyle(shape).fill).toBe(getComputedStyle(inner).color);
  },
};
export const Small: Story = { args: { size: 'sm', variant: 'secondary', text: 'Run now', icon: 'play-arrow' } };

export const AllVariants: Story = {
  render: () =>
    html`<div style="display:flex;gap:var(--space-2);flex-wrap:wrap;align-items:center">
      <mm-button variant="primary" icon="play-arrow">Run query</mm-button>
      <mm-button variant="secondary" icon="add">Add plugin</mm-button>
      <mm-button variant="ghost" icon="account-tree">View lineage</mm-button>
      <mm-button variant="danger" icon="delete">Delete asset</mm-button>
      <mm-button variant="text">Show more</mm-button>
      <mm-button variant="secondary" size="sm" icon="play-arrow">Run now</mm-button>
      <mm-button variant="ghost" icon="content-copy" label="Copy MRN"></mm-button>
    </div>`,
};

export const IconOnly: Story = {
  args: { variant: 'ghost', icon: 'more-horiz', label: 'More actions', text: '' },
  play: async ({ canvasElement }) => {
    const btn = canvasElement.querySelector('mm-button')!;
    const inner = btn.shadowRoot!.querySelector('button')!;
    await expect(inner).toHaveAttribute('aria-label', 'More actions');
  },
};

export const Hover: Story = {
  args: { icon: 'play-arrow' },
  parameters: { pseudo: { hover: true } },
  render: () =>
    html`<div style="display:flex;gap:var(--space-2)">
      <mm-button variant="primary">Run query</mm-button><mm-button variant="secondary">Add plugin</mm-button
      ><mm-button variant="ghost">View lineage</mm-button
      ><mm-button variant="danger" icon="delete">Delete asset</mm-button
      ><mm-button variant="text">Show more</mm-button>
    </div>`,
};
export const Active: Story = { parameters: { pseudo: { active: true } }, render: Hover.render };
export const Focus: Story = {
  args: { icon: 'play-arrow' },
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-button')!.shadowRoot!.querySelector('button'));
  },
};
export const Disabled: Story = {
  render: () =>
    html`<div style="display:flex;gap:var(--space-2)">
      <mm-button variant="primary" disabled>Run query</mm-button
      ><mm-button variant="secondary" disabled>Add plugin</mm-button
      ><mm-button variant="ghost" disabled>View lineage</mm-button
      ><mm-button variant="danger" icon="delete" disabled>Delete asset</mm-button
      ><mm-button variant="text" disabled>Show more</mm-button>
    </div>`,
};
export const Loading: Story = { args: { loading: true, text: 'Running query' } };
export const LongLabel: Story = {
  name: 'Overflowing content',
  render: () =>
    html`<div style="width:260px;display:grid;gap:var(--space-2)">
      <mm-button variant="secondary" icon="table"
        >Open mrn://postgresql/table/shop.public.orders_daily_rollup</mm-button
      >
      <p style="font:var(--text-caption);color:var(--mm-text-2);margin:0">
        Labels never wrap. Keep them to a verb and an object; long identifiers belong in the page, not the button.
      </p>
    </div>`,
};
export const RightToLeft: Story = {
  parameters: { dir: 'rtl' },
  args: { icon: 'arrow-forward', text: 'تشغيل الاستعلام' },
};

export const TooltipOnKeyboardFocusOnly: Story = {
  name: 'Tooltip: keyboard focus shows it, focus moved after a click does not',
  render: () =>
    html`<div style="display:flex;gap:var(--space-2)">
      <mm-button variant="secondary" id="open">Open blade</mm-button>
      <mm-button variant="ghost" icon="close" label="Close" id="close"></mm-button>
    </div>`,
  play: async ({ canvasElement }) => {
    const open = canvasElement.querySelector<HTMLElement>('#open')!;
    const close = canvasElement.querySelector<HTMLElement & { focus(): void }>('#close')!;
    const tip = () => close.shadowRoot!.querySelector('.tip')!.matches(':popover-open');
    // A blade opened by a click moves focus to its close button from script.
    await click(open);
    close.focus();
    await expect(deepActive()).toBe(close.shadowRoot!.querySelector('button'));
    await expect(tip()).toBe(false);
    // Reaching it with the keyboard shows the tooltip.
    open.focus();
    await tab();
    await expect(tip()).toBe(true);
  },
};

export const KeyboardActivation: Story = {
  name: 'Keyboard: Enter and Space activate',
  args: { text: 'Run query', icon: 'play-arrow' },
  render: (a) => html`<mm-button variant="primary" icon=${a.icon} @click=${onClick}>${a.text}</mm-button>`,
  play: async () => {
    onClick.mockClear();
    await tab();
    await press('{Enter}');
    await press('{Space}');
    await expect(onClick).toHaveBeenCalledTimes(2);
  },
};
const onClick = fn();

export const SubmitsForm: Story = {
  name: 'Submits a native form',
  render: () =>
    html`<form
      @submit=${(e: SubmitEvent) => {
        e.preventDefault();
        onSubmit(new FormData(e.target as HTMLFormElement, e.submitter).get('intent'));
      }}
    >
      <mm-button variant="primary" type="submit" name="intent" value="run">Run query</mm-button>
    </form>`,
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    await userEvent.click(canvasElement.querySelector('mm-button')!);
    await expect(onSubmit).toHaveBeenCalledWith('run');
  },
};
const onSubmit = fn();

export const DisabledBlocksActivation: Story = {
  render: () => html`<mm-button variant="primary" disabled @click=${onClick}>Run query</mm-button>`,
  play: async ({ canvasElement }) => {
    onClick.mockClear();
    await userEvent.click(canvasElement.querySelector('mm-button')!.shadowRoot!.querySelector('button')!);
    await expect(onClick).not.toHaveBeenCalled();
  },
};

export const BothThemes: Story = { render: () => themes(AllVariants.render!({} as Args, {} as never)) };
