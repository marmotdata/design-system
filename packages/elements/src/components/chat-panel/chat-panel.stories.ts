import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';
import { click, deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/chat-panel.js';
import '@marmotdata/elements/chat-message.js';
import '@marmotdata/elements/chat-step.js';
import '@marmotdata/elements/change-request.js';
import '@marmotdata/elements/composer.js';
import '@marmotdata/elements/code-sample.js';
import '@marmotdata/elements/disclosure.js';
import '@marmotdata/elements/button.js';
import '@marmotdata/icons/define.js';
import type { MmChatPanel } from './class.ts';

type Args = { heading: string; label: string };

const onClose = fn();

const head = html`<mm-icon slot="icon" name="smart-toy" size="20"></mm-icon>
  <mm-button slot="actions" variant="ghost" icon="history" label="Past conversations"></mm-button>
  <mm-button slot="actions" variant="ghost" icon="add" label="New conversation"></mm-button>`;

const composer = html`<mm-composer slot="footer" label="Ask Marmot" hide-label rows="2" placeholder="Ask about your data" submit-label="Send"></mm-composer>`;

const conversation = html`<mm-chat-message from="person">Who owns orders_daily, and is it fresh?</mm-chat-message>
  <div style="display:grid;gap:var(--space-1)">
    <mm-chat-step>Searched the catalog</mm-chat-step>
    <mm-chat-step>Read orders_daily</mm-chat-step>
  </div>
  <mm-chat-message author="Marmot">
    <div class="mm-prose mm-prose-compact">
      <p><strong>orders_daily</strong> is owned by Analytics Engineering. It was last updated 5 hours ago and holds 1,284,019 rows.</p>
      <p>It is built from <code>shop.orders.v2</code> by the dbt-analytics pipeline, which runs every hour.</p>
    </div>
  </mm-chat-message>
  <mm-chat-message from="person">Add Jane Doe as a second owner.</mm-chat-message>
  <mm-change-request heading="Update an asset" expires="16:30">
    <span slot="reason">Jane Doe asked to be added as an owner of orders_daily.</span>
    <mm-disclosure summary="Show request">
      <mm-code-sample language="json" wrap code=${JSON.stringify({ mrn: 'mrn://postgresql/table/shop.public.orders', owners: { add: ['jane.doe@northwind.dev'] } }, null, 2)}></mm-code-sample>
    </mm-disclosure>
  </mm-change-request>`;

const frame = (content: unknown, style = 'block-size:560px') =>
  html`<div style="${style};display:flex;border:1px solid var(--mm-rule);inline-size:fit-content;max-inline-size:100%">${content}</div>`;

const meta: Meta<Args> = {
  title: 'Components/Layout/Chat panel',
  component: 'mm-chat-panel',
  args: { heading: 'Marmot', label: '' },
  render: (a) =>
    frame(html`<mm-chat-panel heading=${a.heading} label=${a.label} @mm-close=${() => onClose()}>${head} ${conversation} ${composer}</mm-chat-panel>`),
  parameters: {
    usage: {
      html: `<mm-app-shell>
  …
  <mm-chat-panel slot="assistant" heading="Marmot">
    <mm-icon slot="icon" name="smart-toy"></mm-icon>
    <mm-button slot="actions" variant="ghost" icon="history" label="Past conversations"></mm-button>
    <mm-chat-message from="person">Who owns orders_daily?</mm-chat-message>
    <mm-chat-step>Searched the catalog</mm-chat-step>
    <mm-chat-message author="Marmot"><div class="mm-prose mm-prose-compact">…</div></mm-chat-message>
    <mm-composer slot="footer" label="Ask Marmot" hide-label rows="2" submit-label="Send"></mm-composer>
  </mm-chat-panel>
</mm-app-shell>`,
      react: `import { MmChatPanel, MmChatMessage, MmChatStep, MmComposer } from '@marmotdata/react';

<MmChatPanel slot="assistant" heading="Marmot" onMmClose={() => setOpen(false)}>
  <mm-icon slot="icon" name="smart-toy" />
  {turns.map((turn) =>
    turn.kind === 'step' ? (
      <MmChatStep key={turn.id} state={turn.state}>{turn.label}</MmChatStep>
    ) : (
      <MmChatMessage key={turn.id} from={turn.from} author="Marmot" streaming={turn.streaming}>
        <div className="mm-prose mm-prose-compact" dangerouslySetInnerHTML={{ __html: turn.html }} />
      </MmChatMessage>
    ),
  )}
  <MmComposer slot="footer" label="Ask Marmot" hideLabel rows={2} submitLabel="Send" onMmSubmit={send} />
</MmChatPanel>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/chat-panel.js';
  import '@marmotdata/elements/chat-message.js';
  import '@marmotdata/elements/chat-step.js';
  import '@marmotdata/elements/composer.js';
  let { turns, onclose, send } = $props();
</script>

<mm-chat-panel slot="assistant" heading="Marmot" onmm-close={onclose}>
  <mm-icon slot="icon" name="smart-toy"></mm-icon>
  {#each turns as turn (turn.id)}
    {#if turn.kind === 'step'}
      <mm-chat-step state={turn.state}>{turn.label}</mm-chat-step>
    {:else}
      <mm-chat-message from={turn.from} author="Marmot" streaming={turn.streaming}>
        <div class="mm-prose mm-prose-compact">{@html turn.html}</div>
      </mm-chat-message>
    {/if}
  {/each}
  <mm-composer slot="footer" label="Ask Marmot" hide-label rows="2" submit-label="Send" onmm-submit={send}></mm-composer>
</mm-chat-panel>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const panel = (root: HTMLElement) => root.querySelector('mm-chat-panel') as MmChatPanel;
const log = (root: HTMLElement) => panel(root).shadowRoot!.querySelector('.log') as HTMLElement;
const closeButton = (root: HTMLElement) => panel(root).shadowRoot!.querySelector('mm-button[part="close"]')!.shadowRoot!.querySelector('button')!;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const el = panel(canvasElement);
    await el.updateComplete;
    const sr = el.shadowRoot!;
    await expect(sr.querySelector('section')).toHaveAttribute('aria-label', 'Marmot');
    await expect(sr.querySelector('[role="heading"]')).toHaveTextContent('Marmot');
    const l = log(canvasElement);
    await expect(l).toHaveAttribute('role', 'log');
    await expect(l).toHaveAttribute('aria-live', 'polite');
    // Everything fits at this height only when the conversation is short; either way the stop follows overflow.
    await waitFor(() => expect(l.tabIndex).toBe(l.scrollHeight > l.clientHeight + 1 ? 0 : -1));
    await expect(closeButton(canvasElement)).toHaveAttribute('aria-label', 'Close');
  },
};

export const Empty: Story = {
  name: 'Empty: a new conversation',
  render: (a) => frame(html`<mm-chat-panel heading=${a.heading}>${head} ${composer}</mm-chat-panel>`),
};

export const Streaming: Story = {
  name: 'Streaming a reply',
  render: (a) =>
    frame(html`<mm-chat-panel heading=${a.heading}>
      ${head}
      <mm-chat-message from="person">Which dashboards use customers_dim?</mm-chat-message>
      <div style="display:grid;gap:var(--space-1)">
        <mm-chat-step>Searched the catalog</mm-chat-step>
        <mm-chat-step state="running">Reading the lineage of customers_dim</mm-chat-step>
      </div>
      <mm-chat-message author="Marmot" streaming><div class="mm-prose mm-prose-compact"><p>Three dashboards read customers_dim directly:</p></div></mm-chat-message>
      ${composer}
    </mm-chat-panel>`),
};

export const LongHeading: Story = {
  name: 'Long heading is cut short',
  args: { heading: 'support-triage-agent, answering questions about the shop.orders.v2 topic and its consumers' },
  play: async ({ canvasElement }) => {
    const h = panel(canvasElement).shadowRoot!.querySelector('.heading') as HTMLElement;
    await expect(getComputedStyle(h).textOverflow).toBe('ellipsis');
    await expect(h.scrollWidth).toBeGreaterThan(h.clientWidth);
  },
};

const many = Array.from(
  { length: 8 },
  (_, i) => html`<mm-chat-message from="person">Is run ${i + 1} of orders_daily healthy?</mm-chat-message>
    <mm-chat-message author="Marmot"
      ><div class="mm-prose mm-prose-compact"><p>Run ${i + 1} loaded 1,284,019 rows from shop.orders.v2 in 412 ms, with no failed checks.</p></div></mm-chat-message
    >`,
);

export const OverflowingContent: Story = {
  name: 'Overflowing content: follows new messages only at the end',
  render: (a) => frame(html`<mm-chat-panel heading=${a.heading}>${head} ${many} ${composer}</mm-chat-panel>`, 'block-size:420px'),
  play: async ({ canvasElement }) => {
    const el = panel(canvasElement);
    const l = log(canvasElement);
    const gap = () => l.scrollHeight - l.scrollTop - l.clientHeight;
    // Opens at the end of the conversation.
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(1));
    await expect(el.atEnd).toBe(true);
    // It overflows, so the log is a Tab stop for scrolling from the keyboard.
    await waitFor(() => expect(l.tabIndex).toBe(0));
    // New content while at the end keeps the end in view.
    const add = (text: string) => {
      const m = document.createElement('mm-chat-message');
      m.textContent = text;
      el.insertBefore(m, el.querySelector('[slot="footer"]'));
    };
    add('Yes. Nothing failed overnight.');
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(1));
    // Scrolled up to read, new content leaves the reader where they are.
    l.scrollTop = 0;
    l.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(el.atEnd).toBe(false));
    add('customers_dim was also refreshed at 04:12 UTC.');
    await new Promise((r) => setTimeout(r, 100));
    await expect(l.scrollTop).toBe(0);
    // scrollToEnd brings them back and follows again.
    el.scrollToEnd();
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(1));
    await expect(el.atEnd).toBe(true);
  },
};

export const LongIdentifiers: Story = {
  name: 'Long identifiers wrap',
  render: (a) =>
    frame(html`<mm-chat-panel heading=${a.heading}>
      ${head}
      <mm-chat-message from="person">What reads mrn://postgresql/table/shop.public.orders_daily_by_region_and_channel_v2?</mm-chat-message>
      <mm-chat-message author="Marmot"
        ><div class="mm-prose mm-prose-compact">
          <p>mrn://kafka/topic/shop.orders.enriched.with.customer.attributes.v2 reads it every 5 minutes.</p>
        </div></mm-chat-message
      >
      ${composer}
    </mm-chat-panel>`),
  play: async ({ canvasElement }) => {
    const l = log(canvasElement);
    await expect(l.scrollWidth).toBeLessThanOrEqual(l.clientWidth);
  },
};

export const KeyboardClose: Story = {
  name: 'Keyboard: Close and Escape fire mm-close',
  play: async ({ canvasElement }) => {
    onClose.mockClear();
    const close = closeButton(canvasElement);
    // Tab order: past conversations, new conversation, close, then the conversation's own controls.
    await tab();
    await tab();
    await tab();
    await expect(deepActive()).toBe(close);
    await press('{Enter}');
    await expect(onClose).toHaveBeenCalledTimes(1);
    // Escape from inside the composer closes too.
    const textarea = canvasElement.querySelector('mm-composer')!.shadowRoot!.querySelector('textarea')!;
    textarea.focus();
    await press('{Escape}');
    await expect(onClose).toHaveBeenCalledTimes(2);
  },
};

export const EscapeHandled: Story = {
  name: 'Keyboard: Escape already handled inside is left alone',
  render: (a) =>
    frame(html`<mm-chat-panel heading=${a.heading} @mm-close=${() => onClose()}>
      ${head}
      <div @keydown=${(e: KeyboardEvent) => e.key === 'Escape' && e.preventDefault()}>
        <mm-button>Open filters</mm-button>
      </div>
      ${composer}
    </mm-chat-panel>`),
  play: async ({ canvasElement }) => {
    onClose.mockClear();
    const button = canvasElement.querySelector('mm-chat-panel > div mm-button')!.shadowRoot!.querySelector('button')!;
    await click(button);
    await press('{Escape}');
    await expect(onClose).not.toHaveBeenCalled();
  },
};

export const Narrow: Story = {
  name: 'Under 720px: full width',
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: (a) => html`<div style="inline-size:375px;block-size:560px;display:flex">
    <mm-chat-panel heading=${a.heading} style="inline-size:100%">${head} ${conversation} ${composer}</mm-chat-panel>
  </div>`,
};

export const RightToLeft: Story = { parameters: { dir: 'rtl' } };
export const Peat: Story = { name: 'Peat theme', parameters: { theme: 'dark' } };
export const BothThemes: Story = {
  parameters: {
    // The same panel twice, one per theme, repeats its region name; that is the showcase, not the component.
    a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } },
  },
  render: (a) => themes(frame(html`<mm-chat-panel heading=${a.heading} style="--mm-chat-panel-width:100%">${head} ${conversation} ${nothing}</mm-chat-panel>`, 'block-size:520px;inline-size:100%')),
};
