import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/radio-group.js';
import '@marmotdata/elements/button.js';
import '@marmotdata/elements/tag.js';

type Args = { label: string; help: string; error: string; value: string; orientation: string; required: boolean; disabled: boolean };

const options = html`
  <mm-radio value="hourly">Every hour</mm-radio>
  <mm-radio value="daily" description="At 04:00 UTC, after the warehouse load.">Every day</mm-radio>
  <mm-radio value="weekly">Every week</mm-radio>
  <mm-radio value="manual" disabled description="Turned off by your workspace admin.">Only when run manually</mm-radio>
`;

const meta: Meta<Args> = {
  title: 'Components/Forms/Radio group',
  component: 'mm-radio-group',
  subcomponents: { MmRadio: 'mm-radio' } as never,
  args: { label: 'Refresh schedule', help: 'How often Marmot re-scans this source for schema changes.', error: '', value: 'daily', orientation: 'vertical', required: false, disabled: false },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] } },
  render: (a) => html`<mm-radio-group
    label=${a.label}
    help=${a.help}
    error=${a.error}
    value=${a.value}
    orientation=${a.orientation}
    ?required=${a.required}
    ?disabled=${a.disabled}
    >${options}</mm-radio-group
  >`,
  parameters: {
    usage: {
      html: `<mm-radio-group name="schedule" label="Refresh schedule" value="daily">
  <mm-radio value="hourly">Every hour</mm-radio>
  <mm-radio value="daily">Every day</mm-radio>
  <mm-radio value="weekly">Every week</mm-radio>
</mm-radio-group>`,
      react: `import { MmRadioGroup, MmRadio } from '@marmotdata/react';

<MmRadioGroup name="schedule" label="Refresh schedule" value={schedule}
  onMmChange={(e) => setSchedule(e.detail.value)}>
  <MmRadio value="hourly">Every hour</MmRadio>
  <MmRadio value="daily">Every day</MmRadio>
</MmRadioGroup>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/radio-group.js';
  let schedule = $state('daily');
</script>

<mm-radio-group name="schedule" label="Refresh schedule" value={schedule}
  onmm-change={(e) => (schedule = e.detail.value)}>
  <mm-radio value="hourly">Every hour</mm-radio>
  <mm-radio value="daily">Every day</mm-radio>
</mm-radio-group>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Empty: Story = { name: 'Empty (nothing chosen)', args: { value: '' } };
export const Horizontal: Story = {
  args: { orientation: 'horizontal', label: 'Lineage depth', help: '', value: '2' },
  render: (a) => html`<mm-radio-group label=${a.label} value=${a.value} orientation="horizontal">
    <mm-radio value="1">1 hop</mm-radio><mm-radio value="2">2 hops</mm-radio><mm-radio value="3">3 hops</mm-radio><mm-radio value="all">All</mm-radio>
  </mm-radio-group>`,
};
export const Tiles: Story = {
  name: 'Tiles: a choice that leads a form',
  render: () => html`<div style="max-width:720px">
    <mm-radio-group label="When does this task run?" hide-label variant="tiles" value="schedule">
      <mm-radio value="manual" description="Only when someone runs it.">Manually</mm-radio>
      <mm-radio value="schedule" description="Every day, week or month, or once.">On a schedule</mm-radio>
      <mm-radio value="event" description="When a run fails or an alert fires.">When something happens</mm-radio>
    </mm-radio-group>
  </div>`,
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('mm-radio-group')!;
    const radios = Array.from(canvasElement.querySelectorAll('mm-radio'));
    await expect(radios.every((r) => r.hasAttribute('tile'))).toBe(true);
    await expect(group.shadowRoot!.querySelector('[role="radiogroup"]')).not.toBeNull();
    await tab();
    await expect(deepActive()).toBe(radios[1]);
    await press('{ArrowRight}');
    await expect(group.value).toBe('event');
    await expect(radios[2]).toHaveAttribute('aria-checked', 'true');
    await press('{ArrowLeft}{ArrowLeft}');
    await expect(group.value).toBe('manual');
  },
};
export const TilesWithMeta: Story = {
  name: 'Tiles: a Recommended tag in the meta slot',
  render: () => html`<div style="max-width:560px">
    <mm-radio-group label="How Marmot connects to GitHub" variant="tiles" value="app">
      <mm-radio value="app" description="Pick repositories once; access renews itself."
        >GitHub App<mm-tag slot="meta">Recommended</mm-tag></mm-radio
      >
      <mm-radio value="token" description="Paste a personal access token you manage yourself.">Personal access token</mm-radio>
    </mm-radio-group>
  </div>`,
  play: async ({ canvasElement }) => {
    const [app, token] = Array.from(canvasElement.querySelectorAll('mm-radio'));
    const meta = app!.shadowRoot!.querySelector('[part="meta"]')!;
    const label = app!.shadowRoot!.querySelector('[part="label"]')!;
    await expect(getComputedStyle(meta).display).not.toBe('none');
    // On the title line, after the title.
    await expect(Math.abs(meta.getBoundingClientRect().top - label.getBoundingClientRect().top)).toBeLessThan(8);
    await expect(meta.getBoundingClientRect().left).toBeGreaterThan(label.getBoundingClientRect().left);
    await expect(getComputedStyle(token!.shadowRoot!.querySelector('[part="meta"]')!).display).toBe('none');
  },
};
const kubernetes = html`
  <mm-radio value="marmot" description="Nothing to paste. Set Kubernetes to trust this pipeline.">Marmot's identity</mm-radio>
  <mm-radio value="in-cluster" description="Nothing to create. Uses the service account Marmot runs as."
    >This cluster's service account<mm-tag slot="meta">Recommended</mm-tag></mm-radio
  >
  <mm-radio value="token" description="Paste a server URL and a token.">API server and token</mm-radio>
  <mm-radio value="kubeconfig" description="Point to a kubeconfig on the server.">Kubeconfig file</mm-radio>
`;

/** True when no word of the option's title is split across two lines. */
function wordsWhole(radio: Element): boolean {
  const walker = document.createTreeWalker(radio, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('[slot="meta"]')) continue;
    const text = node.textContent ?? '';
    for (const match of text.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const tops = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top)));
      if (tops.size > 1) return false;
    }
  }
  return true;
}

/** The tag is beside the title on its first line, or on a line of its own under it. */
async function tagBesideOrUnder(radio: Element) {
  const meta = radio.shadowRoot!.querySelector('[part="meta"]')!.getBoundingClientRect();
  const label = radio.shadowRoot!.querySelector('[part="label"]')!.getBoundingClientRect();
  const beside = Math.abs(meta.top - label.top) < 8 && meta.left >= label.right - 1;
  const under = meta.top >= label.bottom - 1;
  await expect(beside || under).toBe(true);
}

export const TilesNarrowWithMeta: Story = {
  name: 'Tiles: a tag that does not fit moves under the title',
  render: () => html`<div style="display:grid;gap:var(--space-6)">
    ${[720, 560, 420, 280].map(
      (w) => html`<div style="width:${w}px">
        <mm-radio-group label="How should Marmot sign in to Kubernetes?" variant="tiles" value="in-cluster">${kubernetes}</mm-radio-group>
      </div>`
    )}
  </div>`,
  play: async ({ canvasElement }) => {
    for (const radio of Array.from(canvasElement.querySelectorAll('mm-radio'))) {
      await expect(wordsWhole(radio)).toBe(true);
      if (radio.querySelector('[slot="meta"]')) await tagBesideOrUnder(radio);
    }
    // At 280px the tiles stack and the tag still never squeezes the title.
    const narrow = canvasElement.querySelectorAll('mm-radio-group')[3]!;
    const lefts = new Set(Array.from(narrow.querySelectorAll('mm-radio')).map((r) => Math.round(r.getBoundingClientRect().left)));
    await expect(lefts.size).toBe(1);
  },
};

function columns(group: Element): number {
  const radios = Array.from(group.querySelectorAll('mm-radio'));
  return new Set(radios.map((r) => Math.round(r.getBoundingClientRect().left))).size;
}

const choices = ['Manually', 'On a schedule', 'When something happens', 'After another task', 'From the API'];
export const TilesCountSetsTheGrid: Story = {
  name: 'Tiles: the number of options sets the grid',
  render: () => html`<div style="display:grid;gap:var(--space-6);max-width:720px">
    ${[2, 3, 4, 5].map(
      (n) => html`<mm-radio-group label=${`${n} options`} variant="tiles" value="0">
        ${choices.slice(0, n).map((c, i) => html`<mm-radio value=${String(i)} description="One short line about this option.">${c}</mm-radio>`)}
      </mm-radio-group>`
    )}
  </div>`,
  play: async ({ canvasElement }) => {
    const groups = Array.from(canvasElement.querySelectorAll('mm-radio-group'));
    // Two side by side, three side by side, four as two by two, five one under another.
    await expect(groups.map(columns)).toEqual([2, 3, 2, 1]);
  },
};
export const TilesNarrowStack: Story = {
  name: 'Tiles: a narrow group stacks its tiles',
  render: () => html`<div style="width:360px">
    <mm-radio-group label="When does this task run?" variant="tiles" value="schedule">
      <mm-radio value="manual" description="Only when someone runs it.">Manually</mm-radio>
      <mm-radio value="schedule" description="Every day, week or month, or once.">On a schedule</mm-radio>
      <mm-radio value="event" description="When a run fails or an alert fires.">When something happens</mm-radio>
    </mm-radio-group>
  </div>`,
  play: async ({ canvasElement }) => {
    await expect(columns(canvasElement.querySelector('mm-radio-group')!)).toBe(1);
  },
};
export const TilesBothThemes: Story = {
  name: 'Tiles in both themes',
  render: () =>
    themes(html`<mm-radio-group label="When does this task run?" variant="tiles" value="schedule">
      <mm-radio value="manual" description="Only when someone runs it.">Manually</mm-radio>
      <mm-radio value="schedule" description="Every day, week or month, or once.">On a schedule<mm-tag slot="meta">Recommended</mm-tag></mm-radio>
      <mm-radio value="event" disabled description="Connect an alert source first.">When something happens</mm-radio>
    </mm-radio-group>`),
};
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-radio[value="daily"]'));
  },
};
export const Active: Story = { parameters: { pseudo: { active: true } } };
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { value: '', required: true, error: 'Choose how often to refresh this source.' } };
export const LongIdentifier: Story = {
  name: 'Long identifiers',
  render: () => html`<mm-radio-group label="Primary source" value="pg">
    <mm-radio value="pg"><span style="font:var(--text-mono-dense)">mrn://postgresql/table/shop.public.orders</span></mm-radio>
    <mm-radio value="sf"><span style="font:var(--text-mono-dense)">mrn://snowflake/table/analytics.marts.orders_daily_rollup_by_region_and_channel</span></mm-radio>
  </mm-radio-group>`,
};
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () => html`<div style="width:260px"><mm-radio-group label="What should happen when a column is removed upstream?" value="warn">
    <mm-radio value="warn" description="Owners of every downstream asset get an email and a Slack message.">Warn the owners and keep the column in the catalog until it is confirmed gone</mm-radio>
    <mm-radio value="remove">Remove it straight away</mm-radio>
  </mm-radio-group></div>`,
};
export const RightToLeft: Story = {
  parameters: { dir: 'rtl' },
  render: () => html`<mm-radio-group label="جدول التحديث" value="daily" orientation="horizontal">
    <mm-radio value="hourly">كل ساعة</mm-radio><mm-radio value="daily">كل يوم</mm-radio><mm-radio value="weekly">كل أسبوع</mm-radio>
  </mm-radio-group>`,
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('mm-radio-group')!;
    await tab();
    await press('{ArrowLeft}');
    await expect(group.value).toBe('weekly');
    await press('{ArrowRight}{ArrowRight}');
    await expect(group.value).toBe('hourly');
  },
};
export const All: Story = {
  render: () => html`<div style="display:grid;gap:var(--space-5)">
    <mm-radio-group label="Refresh schedule" value="daily">${options}</mm-radio-group>
    <mm-radio-group label="Sampling" required error="Choose a sampling strategy." orientation="horizontal">
      <mm-radio value="none">None</mm-radio><mm-radio value="random">Random</mm-radio><mm-radio value="stratified">Stratified</mm-radio>
    </mm-radio-group>
  </div>`,
};
export const BothThemes: Story = { render: () => themes(All.render!({} as Args, {} as never)) };

export const KeyboardArrows: Story = {
  name: 'Keyboard: arrows move and choose, skipping disabled',
  render: () => html`<div style="display:grid;gap:var(--space-4)"><mm-radio-group label="Refresh schedule">${options}</mm-radio-group><mm-button>Save schedule</mm-button></div>`,
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('mm-radio-group')!;
    const radios = Array.from(canvasElement.querySelectorAll('mm-radio'));
    const change = fn();
    group.addEventListener('mm-change', change);
    await tab();
    await expect(deepActive()).toBe(radios[0]);
    await expect(group.value).toBe('');
    await press(' ');
    await expect(group.value).toBe('hourly');
    await expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    await press('{ArrowDown}');
    await expect(group.value).toBe('daily');
    await press('{ArrowRight}');
    await expect(group.value).toBe('weekly');
    // The disabled option is skipped and the group wraps.
    await press('{ArrowDown}');
    await expect(group.value).toBe('hourly');
    await press('{ArrowUp}');
    await expect(group.value).toBe('weekly');
    await expect(deepActive()).toBe(radios[2]);
    await expect(radios.map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1]);
    await expect(change).toHaveBeenCalledTimes(5);
    // Tab leaves the group in one step.
    await tab();
    await expect(deepActive()).toBe(canvasElement.querySelector('mm-button')!.shadowRoot!.querySelector('button'));
  },
};

export const ClickChooses: Story = {
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('mm-radio-group')!;
    await userEvent.click(canvasElement.querySelector('mm-radio[value="weekly"]')!);
    await expect(group.value).toBe('weekly');
    await userEvent.click(canvasElement.querySelector('mm-radio[value="manual"]')!);
    await expect(group.value).toBe('weekly');
  },
};

const onSubmit = fn();
export const SubmitsForm: Story = {
  name: 'Submits and resets with a native form',
  render: () => html`<form
    style="display:grid;gap:var(--space-4)"
    @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      onSubmit(Object.fromEntries(new FormData(e.target as HTMLFormElement)));
    }}
  >
    <mm-radio-group name="schedule" label="Refresh schedule">
      <mm-radio value="hourly">Every hour</mm-radio>
      <mm-radio value="daily" checked>Every day</mm-radio>
    </mm-radio-group>
    <mm-radio-group name="sampling" label="Sampling" required orientation="horizontal">
      <mm-radio value="none">None</mm-radio>
      <mm-radio value="random">Random</mm-radio>
    </mm-radio-group>
    <div><mm-button variant="primary" type="submit">Save source</mm-button></div>
  </form>`,
  play: async ({ canvasElement }) => {
    onSubmit.mockClear();
    const form = canvasElement.querySelector('form')!;
    const [schedule, sampling] = Array.from(canvasElement.querySelectorAll('mm-radio-group'));
    await expect(schedule!.value).toBe('daily');
    form.requestSubmit();
    await expect(onSubmit).not.toHaveBeenCalled();
    await expect(deepActive()).toBe(sampling!.querySelector('mm-radio'));
    await press('{ArrowRight}');
    await tab(true);
    await press('{ArrowUp}');
    form.requestSubmit();
    await expect(onSubmit).toHaveBeenCalledWith({ schedule: 'hourly', sampling: 'random' });
    form.reset();
    await expect(schedule!.value).toBe('daily');
    await expect(sampling!.value).toBe('');
    await expect(Object.fromEntries(new FormData(form))).toEqual({ schedule: 'daily' });
  },
};
