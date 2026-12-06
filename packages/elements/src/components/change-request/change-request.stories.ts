import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';
import { click, deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/change-request.js';
import '@marmotdata/elements/disclosure.js';
import '@marmotdata/elements/code-sample.js';
import type { ChangeRequestState, MmChangeRequest } from './class.ts';

type Args = { heading: string; state: ChangeRequestState; destructive: boolean; expires: string; busy: boolean };

const onApprove = fn();
const onDecline = fn();

const update = JSON.stringify({ mrn: 'mrn://postgresql/table/shop.public.orders', owners: { add: ['jane.doe@northwind.dev'] } }, null, 2);
const removal = JSON.stringify({ mrn: 'mrn://postgresql/table/shop.public.orders_backup_2023' }, null, 2);

const column = (content: unknown) => html`<div style="inline-size:26rem;max-inline-size:100%;display:grid;gap:var(--space-4);padding:var(--space-4);background:var(--mm-surface)">${content}</div>`;

const request = (a: Partial<Args>) => html`<mm-change-request
  heading=${a.heading ?? (a.destructive ? 'Remove an asset' : 'Update an asset')}
  state=${a.state ?? 'pending'}
  ?destructive=${!!a.destructive}
  expires=${a.expires ?? ''}
  ?busy=${!!a.busy}
  @mm-approve=${() => onApprove()}
  @mm-decline=${() => onDecline()}
>
  <span slot="reason">${a.destructive ? 'orders_backup_2023 has had no reads in 14 months and Analytics Engineering asked to tidy it up.' : 'Jane Doe asked to be added as an owner of orders_daily.'}</span>
  <mm-disclosure summary="Show request">
    <mm-code-sample language="json" wrap code=${a.destructive ? removal : update}></mm-code-sample>
  </mm-disclosure>
  ${a.state === 'failed' ? html`<span slot="meta">The catalog refused the change because Jane Doe is not in the workspace.</span>` : ''}
</mm-change-request>`;

const meta: Meta<Args> = {
  title: 'Components/Actions/Change request',
  component: 'mm-change-request',
  args: { heading: 'Update an asset', state: 'pending', destructive: false, expires: '16:30', busy: false },
  argTypes: { state: { control: 'select', options: ['pending', 'running', 'done', 'failed', 'declined', 'expired', 'dismissed'] } },
  render: (a) => column(request(a)),
  parameters: {
    usage: {
      html: `<mm-change-request heading="Update an asset" expires="16:30">
  <span slot="reason">Jane Doe asked to be added as an owner of orders_daily.</span>
  <mm-disclosure summary="Show request">
    <mm-code-sample language="json" wrap code='{"owners":{"add":["jane.doe@northwind.dev"]}}'></mm-code-sample>
  </mm-disclosure>
</mm-change-request>`,
      react: `import { MmChangeRequest, MmDisclosure, MmCodeSample } from '@marmotdata/react';

<MmChangeRequest
  heading={proposal.title}
  state={proposal.state}
  destructive={proposal.removes}
  expires={formatTime(proposal.expiresAt)}
  busy={sending}
  onMmApprove={() => decide(proposal.id, 'approve')}
  onMmDecline={() => decide(proposal.id, 'decline')}
>
  <span slot="reason">{proposal.reason}</span>
  <MmDisclosure summary="Show request">
    <MmCodeSample language="json" wrap code={JSON.stringify(proposal.request, null, 2)} />
  </MmDisclosure>
</MmChangeRequest>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/change-request.js';
  import '@marmotdata/elements/disclosure.js';
  import '@marmotdata/elements/code-sample.js';
  let { proposal, decide, sending } = $props();
</script>

<mm-change-request
  heading={proposal.title}
  state={proposal.state}
  destructive={proposal.removes}
  expires={formatTime(proposal.expiresAt)}
  busy={sending}
  onmm-approve={() => decide(proposal.id, 'approve')}
  onmm-decline={() => decide(proposal.id, 'decline')}
>
  <span slot="reason">{proposal.reason}</span>
  <mm-disclosure summary="Show request">
    <mm-code-sample language="json" wrap code={JSON.stringify(proposal.request, null, 2)}></mm-code-sample>
  </mm-disclosure>
</mm-change-request>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const el = (root: HTMLElement) => root.querySelector('mm-change-request') as MmChangeRequest;
const inner = (root: HTMLElement, part: string) => el(root).shadowRoot!.querySelector(`mm-button[part="${part}"]`)!.shadowRoot!.querySelector('button')!;

export const Pending: Story = {
  play: async ({ canvasElement }) => {
    const r = el(canvasElement);
    await r.updateComplete;
    const sr = r.shadowRoot!;
    await expect(sr.querySelector('.kicker')).toHaveTextContent('Wants to make a change');
    await expect(sr.querySelector('mm-button[part="approve"]')).toHaveAttribute('variant', 'primary');
    await expect(sr.querySelector('mm-button[part="approve"]')).toHaveTextContent('Approve');
    await expect(sr.querySelector('mm-button[part="decline"]')).toHaveTextContent('Decline');
    await expect(sr.querySelector('.expires')).toHaveTextContent('Waits until 16:30');
    // The agent's words are attributed: a Generated tag beside them.
    await expect(sr.querySelector('.reason mm-tag')).toHaveAttribute('variant', 'generated');
  },
};

export const Destructive: Story = {
  name: 'Destructive: a removal',
  args: { destructive: true, heading: 'Remove an asset' },
  play: async ({ canvasElement }) => {
    const r = el(canvasElement);
    await r.updateComplete;
    const sr = r.shadowRoot!;
    await expect(sr.querySelector('.kicker')).toHaveTextContent('Wants to remove something');
    const approve = sr.querySelector('mm-button[part="approve"]')!;
    await expect(approve).toHaveAttribute('variant', 'danger');
    await expect(approve).toHaveAttribute('icon', 'delete');
    await expect(approve).toHaveTextContent('Approve removal');
  },
};

export const Busy: Story = {
  name: 'Busy: sending the decision',
  args: { busy: true },
  play: async ({ canvasElement }) => {
    onApprove.mockClear();
    await el(canvasElement).updateComplete;
    const approve = inner(canvasElement, 'approve');
    await expect(approve).toHaveAttribute('aria-disabled', 'true');
    await expect(inner(canvasElement, 'decline')).toHaveAttribute('aria-disabled', 'true');
    approve.click();
    await expect(onApprove).not.toHaveBeenCalled();
  },
};

export const Running: Story = { args: { state: 'running' } };
export const Done: Story = {
  args: { state: 'done' },
  play: async ({ canvasElement }) => {
    const sr = el(canvasElement).shadowRoot!;
    await expect(sr.querySelector('mm-button')).toBeNull();
    // The expected end gets no pill.
    await expect(sr.querySelector('mm-status-pill')).toBeNull();
    await expect(sr.querySelector('.outcome')).toHaveTextContent('Done');
  },
};
export const Failed: Story = {
  args: { state: 'failed' },
  play: async ({ canvasElement }) => {
    const pill = el(canvasElement).shadowRoot!.querySelector('mm-status-pill')!;
    await expect(pill).toHaveAttribute('state', 'failed');
    await expect(pill).toHaveTextContent('Failed');
  },
};
export const Declined: Story = { args: { state: 'declined' } };
export const Expired: Story = {
  args: { state: 'expired' },
  play: async ({ canvasElement }) => {
    const pill = el(canvasElement).shadowRoot!.querySelector('mm-status-pill')!;
    await expect(pill).toHaveTextContent('Expired');
    await expect(el(canvasElement).shadowRoot!.querySelector('.expires')).toBeNull();
  },
};
export const Dismissed: Story = { args: { state: 'dismissed' } };

export const AllStates: Story = {
  name: 'Every state',
  render: () =>
    column(html`${(['pending', 'running', 'done', 'failed', 'declined', 'expired', 'dismissed'] as const).map((s) => request({ state: s, expires: '16:30' }))}
    ${request({ destructive: true, expires: 'Friday 14:00' })}`),
};

export const Keyboard: Story = {
  name: 'Keyboard: approve and decline',
  play: async ({ canvasElement }) => {
    onApprove.mockClear();
    onDecline.mockClear();
    const r = el(canvasElement);
    await r.updateComplete;
    // Tab reaches the request's details first, then Approve and Decline.
    await tab();
    const disclosure = canvasElement.querySelector('mm-disclosure')!.shadowRoot!.querySelector('button')!;
    await expect(deepActive()).toBe(disclosure);
    await tab();
    await expect(deepActive()).toBe(inner(canvasElement, 'approve'));
    await press('{Enter}');
    await expect(onApprove).toHaveBeenCalledTimes(1);
    await tab();
    await expect(deepActive()).toBe(inner(canvasElement, 'decline'));
    await press('{Space}');
    await expect(onDecline).toHaveBeenCalledTimes(1);
  },
};

export const DecisionKeepsFocus: Story = {
  name: 'Keyboard: focus stays on the request once decided, and the outcome is announced',
  play: async ({ canvasElement }) => {
    const r = el(canvasElement);
    await r.updateComplete;
    await click(inner(canvasElement, 'approve'));
    r.state = 'running';
    await r.updateComplete;
    const box = r.shadowRoot!.querySelector('.request') as HTMLElement;
    await waitFor(() => expect(deepActive()).toBe(box));
    await expect(r.shadowRoot!.querySelector('[role="status"]')).toHaveTextContent('Update an asset: Making the change');
    r.state = 'done';
    await r.updateComplete;
    await expect(r.shadowRoot!.querySelector('[role="status"]')).toHaveTextContent('Update an asset: Done');
  },
};

export const CustomLabels: Story = {
  name: 'Custom labels and kicker',
  render: () =>
    column(html`<mm-change-request heading="Restart a pipeline" kicker="Wants to run something" approve-label="Restart" decline-label="Not now">
      <span slot="reason">dbt-analytics failed at 04:12 UTC with a timeout and has not run since.</span>
    </mm-change-request>`),
};

export const LongContent: Story = {
  name: 'Long heading, reason and identifiers',
  render: () =>
    column(html`<mm-change-request heading="Update the description, owners and tags of orders_daily_by_region_and_channel_v2" expires="Friday 14:00">
      <span slot="reason"
        >mrn://postgresql/table/shop.public.orders_daily_by_region_and_channel_v2 has no description, and the checkout team wrote one in the runbook last week. I copied it across, added Analytics Engineering as owner and tagged it finance.</span
      >
      <mm-disclosure summary="Show request">
        <mm-code-sample language="json" wrap code=${JSON.stringify({ mrn: 'mrn://postgresql/table/shop.public.orders_daily_by_region_and_channel_v2', description: 'One row per region, channel and day.', owners: { add: ['analytics-engineering'] }, tags: { add: ['finance'] } }, null, 2)}></mm-code-sample>
      </mm-disclosure>
    </mm-change-request>`),
  play: async ({ canvasElement }) => {
    const r = el(canvasElement);
    await expect(r.scrollWidth).toBeLessThanOrEqual(r.clientWidth + 1);
  },
};

export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, render: AllStates.render };
export const Peat: Story = { name: 'Peat theme', parameters: { theme: 'dark' }, render: AllStates.render };
export const BothThemes: Story = { render: () => themes(column(html`${request({ expires: '16:30' })} ${request({ destructive: true })} ${request({ state: 'failed' })}`)) };
