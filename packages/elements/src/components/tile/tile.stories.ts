import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/tile.js';
import '@marmotdata/elements/tag.js';
import '@marmotdata/elements/status-pill.js';

type Args = { text: string; description: string; icon: string; provider: string; href: string; disabled: boolean };

const grid = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(min(22rem,100%),1fr));gap:var(--space-3);max-width:760px';

const meta: Meta<Args> = {
  title: 'Components/Actions/Tile',
  component: 'mm-tile',
  args: { text: 'Check for stale tables', description: 'Every Monday, list tables in shop.public that have not loaded for a week.', icon: 'schedule', provider: '', href: '', disabled: false },
  render: (a) =>
    html`<div style="max-width:360px">
      <mm-tile description=${a.description} icon=${a.icon} provider=${a.provider} href=${a.href} ?disabled=${a.disabled} @click=${onActivate}
        >${a.text}<mm-tag slot="meta">Every Monday</mm-tag><mm-tag slot="meta">Reads only</mm-tag></mm-tile
      >
    </div>`,
  parameters: {
    usage: {
      html: `<mm-tile icon="schedule" description="Every Monday, list tables that have not loaded for a week.">
  Check for stale tables
  <mm-tag slot="meta">Every Monday</mm-tag>
</mm-tile>`,
      react: `import { MmTile, MmTag } from '@marmotdata/react';

<MmTile icon="schedule" description="Every Monday, list tables that have not loaded for a week." onClick={useBlueprint}>
  Check for stale tables
  <MmTag slot="meta">Every Monday</MmTag>
</MmTile>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/tile.js';
</script>

<mm-tile icon="schedule" description="Every Monday, list tables that have not loaded for a week." onclick={useBlueprint}>
  Check for stale tables
  <mm-tag slot="meta">Every Monday</mm-tag>
</mm-tile>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;
const onActivate = fn();

export const Default: Story = {};
export const Grid: Story = {
  name: 'A grid of ready-made tasks',
  render: () => html`<ul role="list" style="${grid};margin:0;padding:0;list-style:none">
    <li style="display:grid">
      <mm-tile icon="schedule" description="Every Monday, list tables in shop.public that have not loaded for a week."
        >Check for stale tables<mm-tag slot="meta">Every Monday</mm-tag><mm-tag slot="meta">Reads only</mm-tag></mm-tile
      >
    </li>
    <li style="display:grid">
      <mm-tile icon="error" description="When a dbt run fails, find the model and the upstream change that broke it."
        >Explain failed runs<mm-tag slot="meta">When a run fails</mm-tag><mm-status-pill slot="meta" status="warning">Makes changes</mm-status-pill></mm-tile
      >
    </li>
    <li style="display:grid">
      <mm-tile icon="edit-note" description="Choose when it runs, what it does and what it may change.">Start from scratch</mm-tile>
    </li>
  </ul>`,
};
export const LineageNode: Story = {
  name: 'Asset node with a provider, folding its details',
  render: () => {
    const toggle = (e: Event) => {
      const t = e.currentTarget as HTMLElement & { expanded?: string };
      t.expanded = t.expanded === 'true' ? 'false' : 'true';
      (t.parentElement!.querySelector('#details') as HTMLElement).hidden = t.expanded !== 'true';
    };
    return html`<div style="display:grid;gap:var(--space-2);max-width:360px">
      <mm-tile provider="postgresql" description="PostgreSQL" expanded="false" controls="details" @click=${toggle}>orders_daily</mm-tile>
      <p id="details" hidden style="margin:0;font:var(--text-caption);color:var(--mm-text-2)">Daily order totals by region. 1,284,019 rows.</p>
    </div>`;
  },
  play: async ({ canvasElement }) => {
    const tile = canvasElement.querySelector('mm-tile')!;
    const inner = tile.shadowRoot!.querySelector('button')!;
    await tab();
    await expect(deepActive()).toBe(inner);
    await press('{Enter}');
    await expect(inner).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.querySelector('#details')).not.toHaveAttribute('hidden');
    await press('{Space}');
    await expect(inner).toHaveAttribute('aria-expanded', 'false');
  },
};
export const Pressed: Story = {
  name: 'Selected (pressed)',
  render: () => html`<div style="${grid}">
    <mm-tile icon="table" pressed="true" description="1,284,019 rows">orders_daily</mm-tile>
    <mm-tile icon="table" pressed="false" description="48,210 rows">customers_dim</mm-tile>
  </div>`,
  play: async ({ canvasElement }) => {
    const [a, b] = Array.from(canvasElement.querySelectorAll('mm-tile'));
    await expect(a!.shadowRoot!.querySelector('button')).toHaveAttribute('aria-pressed', 'true');
    await expect(b!.shadowRoot!.querySelector('button')).toHaveAttribute('aria-pressed', 'false');
  },
};
export const Link: Story = { args: { href: '#tasks/new', icon: 'edit-note', text: 'Start from scratch', description: 'Choose when it runs, what it does and what it may change.' } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-tile')!.shadowRoot!.querySelector('button'));
  },
};
export const Active: Story = { parameters: { pseudo: { active: true } } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    onActivate.mockClear();
    await userEvent.click(canvasElement.querySelector('mm-tile')!.shadowRoot!.querySelector('button')!);
    await expect(onActivate).not.toHaveBeenCalled();
  },
};
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () => html`<div style="width:220px">
    <mm-tile provider="kafka" description="mrn://kafka/topic/shop.orders.v2.dead_letter_queue_for_support_triage_agent"
      >shop.orders.v2.dead_letter_queue_for_support_triage_agent</mm-tile
    >
  </div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { text: 'التحقق من الجداول القديمة', description: 'كل يوم اثنين.' } };
const summaryGrid = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr));gap:var(--space-3);max-width:760px';
export const Summary: Story = {
  name: 'Summary tiles',
  render: () => html`<div style="${summaryGrid}">
    <mm-tile label="When it runs" expanded="true">Every Monday at 09:00</mm-tile>
    <mm-tile label="Reads" expanded="false" provider="github">GitHub</mm-tile>
    <mm-tile label="Changes" expanded="false">Nothing</mm-tile>
    <mm-tile label="Where results go" expanded="false">The task's page</mm-tile>
  </div>`,
  play: async ({ canvasElement }) => {
    const first = canvasElement.querySelector('mm-tile')!.shadowRoot!;
    await expect(first.querySelector('button')).toHaveAttribute('aria-expanded', 'true');
    await expect(first.querySelector('[part="label"]')).toHaveTextContent('When it runs');
    // The chevron sits on the label row, so it is in the same place on every tile
    await expect(first.querySelector('[part="label"] .chevron')).not.toBeNull();
  },
};
export const KeyboardActivation: Story = {
  name: 'Keyboard: Enter and Space activate',
  play: async ({ canvasElement }) => {
    onActivate.mockClear();
    const inner = canvasElement.querySelector('mm-tile')!.shadowRoot!.querySelector('button')!;
    await tab();
    await press('{Enter}');
    await press('{Space}');
    await expect(onActivate).toHaveBeenCalledTimes(2);
  },
};
export const BothThemes: Story = {
  render: () =>
    themes(html`<div style="display:grid;gap:var(--space-3)">
      ${Grid.render!({} as Args, {} as never)}
      <mm-tile provider="postgresql" description="PostgreSQL" expanded="false">orders_daily</mm-tile>
      <mm-tile icon="table" pressed="true" description="1,284,019 rows">orders_daily</mm-tile>
      <mm-tile icon="table" disabled description="Connect a warehouse first.">customers_dim</mm-tile>
      ${Summary.render!({} as Args, {} as never)}
    </div>`),
};
