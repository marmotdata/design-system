import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/chat-message.js';
import type { MmChatMessage } from './class.ts';

type Args = { from: 'person' | 'agent'; author: string; streaming: boolean; generated: boolean; text: string };

const column = (content: unknown) => html`<div style="inline-size:26rem;max-inline-size:100%;display:flex;flex-direction:column;gap:var(--space-4);padding:var(--space-4);background:var(--mm-surface)">${content}</div>`;

const reply = html`<div class="mm-prose mm-prose-compact">
  <p><strong>orders_daily</strong> is owned by Analytics Engineering and was last updated 5 hours ago.</p>
  <ul>
    <li>1,284,019 rows</li>
    <li>Built hourly from <code>shop.orders.v2</code> by dbt-analytics</li>
  </ul>
</div>`;

const meta: Meta<Args> = {
  title: 'Components/Data/Chat message',
  component: 'mm-chat-message',
  args: { from: 'person', author: 'Marmot', streaming: false, generated: false, text: 'Who owns orders_daily, and is it fresh?' },
  argTypes: { from: { control: 'inline-radio', options: ['person', 'agent'] }, text: { name: 'text (slot)' } },
  render: (a) =>
    column(html`<mm-chat-message from=${a.from} author=${a.author} ?streaming=${a.streaming} ?generated=${a.generated}
      >${a.from === 'agent' ? html`<div class="mm-prose mm-prose-compact"><p>${a.text}</p></div>` : a.text}</mm-chat-message
    >`),
  parameters: {
    usage: {
      html: `<mm-chat-message from="person">Who owns orders_daily?</mm-chat-message>
<mm-chat-message author="Marmot">
  <div class="mm-prose mm-prose-compact"><p><strong>orders_daily</strong> is owned by Analytics Engineering.</p></div>
</mm-chat-message>`,
      react: `import { MmChatMessage } from '@marmotdata/react';

<MmChatMessage from="person">{question}</MmChatMessage>
<MmChatMessage author="Marmot" streaming={pending}>
  <div className="mm-prose mm-prose-compact" dangerouslySetInnerHTML={{ __html: renderMarkdown(answer) }} />
</MmChatMessage>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/chat-message.js';
  let { question, answerHtml, pending } = $props();
</script>

<mm-chat-message from="person">{question}</mm-chat-message>
<mm-chat-message author="Marmot" streaming={pending}>
  <div class="mm-prose mm-prose-compact">{@html answerHtml}</div>
</mm-chat-message>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const message = (root: HTMLElement, i = 0) => root.querySelectorAll('mm-chat-message')[i] as MmChatMessage;

export const Person: Story = {
  name: 'From a person',
  play: async ({ canvasElement }) => {
    const m = message(canvasElement);
    await m.updateComplete;
    await expect(m).toHaveAttribute('from', 'person');
    await expect(m.shadowRoot!.querySelector('.visually-hidden')).toHaveTextContent('You:');
    const bubble = m.shadowRoot!.querySelector('.message') as HTMLElement;
    await expect(getComputedStyle(m.shadowRoot!.querySelector('.content')!).whiteSpace).toBe('pre-wrap');
    await expect(bubble.getBoundingClientRect().width).toBeLessThanOrEqual(m.getBoundingClientRect().width * 0.85 + 1);
  },
};

export const Agent: Story = {
  name: 'From the agent',
  render: () => column(html`<mm-chat-message author="Marmot">${reply}</mm-chat-message>`),
  play: async ({ canvasElement }) => {
    const m = message(canvasElement);
    await m.updateComplete;
    await expect(m).toHaveAttribute('from', 'agent');
    await expect(m.shadowRoot!.querySelector('.visually-hidden')).toHaveTextContent('Marmot:');
    // No bubble: full width, no ground.
    const wrap = m.shadowRoot!.querySelector('.message') as HTMLElement;
    await expect(getComputedStyle(wrap).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    // Prose in a reply has no outer margins.
    const first = canvasElement.querySelector('.mm-prose > :first-child') as HTMLElement;
    await expect(getComputedStyle(first).marginBlockStart).toBe('0px');
  },
};

export const Conversation: Story = {
  render: () =>
    column(html`<mm-chat-message from="person">Who owns orders_daily, and is it fresh?</mm-chat-message>
      <mm-chat-message author="Marmot">${reply}</mm-chat-message>
      <mm-chat-message from="person">Thanks.
Can you also check customers_dim?</mm-chat-message>`),
};

export const Streaming: Story = {
  name: 'Streaming',
  render: () => column(html`<mm-chat-message author="Marmot" streaming><div class="mm-prose mm-prose-compact"><p>Three dashboards read customers_dim directly</p></div></mm-chat-message>`),
  play: async ({ canvasElement }) => {
    const m = message(canvasElement);
    await m.updateComplete;
    await expect(m.shadowRoot!.querySelector('[part="indicator"]')).toBeTruthy();
    m.streaming = false;
    await m.updateComplete;
    await expect(m.shadowRoot!.querySelector('[part="indicator"]')).toBeNull();
  },
};

export const Generated: Story = {
  name: 'Generated tag, for a reply shown outside its conversation',
  render: () => column(html`<mm-chat-message author="support-triage-agent" generated>${reply}</mm-chat-message>`),
  play: async ({ canvasElement }) => {
    const m = message(canvasElement);
    await m.updateComplete;
    const tag = m.shadowRoot!.querySelector('mm-tag')!;
    await expect(tag).toHaveAttribute('variant', 'generated');
    // Never on a person's message.
    m.from = 'person';
    await m.updateComplete;
    await expect(m.shadowRoot!.querySelector('mm-tag')).toBeNull();
  },
};

export const RichReply: Story = {
  name: 'Rich reply: headings, code and a table',
  render: () =>
    column(html`<mm-chat-message author="Marmot">
      <div class="mm-prose mm-prose-compact">
        <h2>Freshness of shop tables</h2>
        <p>Two tables missed their last load.</p>
        <table>
          <thead><tr><th>Table</th><th>Last updated</th><th>Rows</th></tr></thead>
          <tbody>
            <tr><td>orders_daily</td><td>5 hours ago</td><td>1,284,019</td></tr>
            <tr><td>customers_dim</td><td>2 days ago</td><td>88,410</td></tr>
          </tbody>
        </table>
        <pre><code>select count(*) from shop.public.orders where placed_at &gt; now() - interval '1 day';</code></pre>
        <blockquote>Loaded hourly by the checkout service.</blockquote>
      </div>
    </mm-chat-message>`),
  play: async ({ canvasElement }) => {
    const m = message(canvasElement);
    await expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth + 1);
  },
};

export const LongIdentifiers: Story = {
  name: 'Long identifiers wrap',
  render: () =>
    column(html`<mm-chat-message from="person">What reads mrn://postgresql/table/shop.public.orders_daily_by_region_and_channel_v2?</mm-chat-message>
      <mm-chat-message author="Marmot"
        ><div class="mm-prose mm-prose-compact"><p>mrn://kafka/topic/shop.orders.enriched.with.customer.attributes.v2 reads it.</p></div></mm-chat-message
      >`),
  play: async ({ canvasElement }) => {
    for (const m of canvasElement.querySelectorAll('mm-chat-message')) await expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth + 1);
  },
};

export const RightToLeft: Story = { parameters: { dir: 'rtl' }, render: Conversation.render };
export const Peat: Story = { name: 'Peat theme', parameters: { theme: 'dark' }, render: Conversation.render };
export const BothThemes: Story = { render: () => themes(Conversation.render!({} as Args, {} as never)) };
