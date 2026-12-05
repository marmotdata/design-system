import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';
import { click, deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/copy-value.js';
import '@marmotdata/elements/text-field.js';
import type { MmCopyValue } from './class.ts';

type Args = { label: string; value: string; truncate: boolean; hideLabel: boolean };

const ISSUER = 'https://shop.marmotdata.cloud';
const JWKS = 'https://shop.marmotdata.cloud/.well-known/jwks.json';
const CALLBACK = 'https://shop.marmotdata.cloud/api/v1/connections/github/callback?installation_flow=organisation&return_to=%2Fplugins%2Fgithub';

const meta: Meta<Args> = {
  title: 'Components/Forms/Copy value',
  component: 'mm-copy-value',
  args: { label: 'Issuer', value: ISSUER, truncate: false, hideLabel: false },
  render: (a) =>
    html`<mm-copy-value
      label=${a.label}
      value=${a.value}
      ?truncate=${a.truncate}
      ?hide-label=${a.hideLabel}
      style="max-width:480px"
      @mm-copy=${(e: CustomEvent) => onCopy(e.detail.value)}
    ></mm-copy-value>`,
  parameters: {
    usage: {
      html: `<mm-copy-value label="Issuer" value="https://shop.marmotdata.cloud"></mm-copy-value>
<mm-copy-value label="Callback URL" value="https://shop.marmotdata.cloud/api/v1/…" truncate></mm-copy-value>`,
      react: `import { MmCopyValue } from '@marmotdata/react';

<MmCopyValue label="Issuer" value={identity.issuer} onMmCopy={(e) => track(e.detail.value)} />`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/copy-value.js';
</script>

<mm-copy-value label="Issuer" value={identity.issuer}></mm-copy-value>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const onCopy = fn();
const writes = fn(async (_text: string) => {});
const stubClipboard = () => {
  writes.mockClear();
  onCopy.mockClear();
  Object.defineProperty(navigator.clipboard, 'writeText', { value: writes, configurable: true });
};
const valueIn = (el: HTMLElement) => el.querySelector('mm-copy-value') as MmCopyValue;
const copyHost = (host: MmCopyValue) => host.shadowRoot!.querySelector('mm-copy-button')!.shadowRoot!.querySelector('mm-button')!;
const copyButton = (host: MmCopyValue) =>
  host.shadowRoot!.querySelector('mm-copy-button')!.shadowRoot!.querySelector('mm-button')!.shadowRoot!.querySelector('button')!;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const host = valueIn(canvasElement);
    const group = host.shadowRoot!.querySelector('[role="group"]')!;
    const label = host.shadowRoot!.getElementById(group.getAttribute('aria-labelledby')!)!;
    await expect(label).toHaveTextContent('Issuer');
    await expect(host.shadowRoot!.querySelector('.value')).toHaveTextContent(ISSUER);
    // Never an input: nothing to type into.
    await expect(host.shadowRoot!.querySelector('input, textarea')).toBeNull();
    await expect(copyHost(host)).toHaveTextContent('Copy');
  },
};

export const Hover: Story = { parameters: { pseudo: { hover: true } } };

export const KeyboardCopy: Story = {
  name: 'Keyboard: copy confirms "Copied"',
  play: async ({ canvasElement }) => {
    stubClipboard();
    const host = valueIn(canvasElement);
    await tab();
    await expect(deepActive()).toBe(copyButton(host));
    await press('{Enter}');
    await expect(writes).toHaveBeenCalledWith(ISSUER);
    await expect(onCopy).toHaveBeenCalledWith(ISSUER);
    await waitFor(() => expect(copyHost(host)).toHaveTextContent('Copied'));
  },
};

export const ClickCopy: Story = {
  name: 'Click copies',
  args: { label: 'Key set URL', value: JWKS },
  play: async ({ canvasElement }) => {
    stubClipboard();
    await click(copyButton(valueIn(canvasElement)));
    await expect(writes).toHaveBeenCalledWith(JWKS);
  },
};

export const LongWraps: Story = {
  name: 'Overflowing content: wraps',
  args: { label: 'Callback URL', value: CALLBACK },
  play: async ({ canvasElement }) => {
    const host = valueIn(canvasElement);
    const value = host.shadowRoot!.querySelector<HTMLElement>('.value')!;
    await expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth + 1);
    // Wrapping values are not a Tab stop; Tab goes straight to Copy.
    await expect(value).not.toHaveAttribute('tabindex');
  },
};

export const Truncated: Story = {
  name: 'Overflowing content: truncates, full value on focus',
  args: { label: 'Callback URL', value: CALLBACK, truncate: true },
  play: async ({ canvasElement }) => {
    const host = valueIn(canvasElement);
    const value = host.shadowRoot!.querySelector<HTMLElement>('.value')!;
    await expect(value).toHaveAttribute('title', CALLBACK);
    const oneLine = value.getBoundingClientRect().height;
    await tab();
    await expect(deepActive()).toBe(value);
    await waitFor(() => expect(value.getBoundingClientRect().height).toBeGreaterThan(oneLine));
    await tab();
    await expect(deepActive()).toBe(copyButton(host));
  },
};

export const Empty: Story = {
  args: { value: '' },
  play: async ({ canvasElement }) => {
    const host = valueIn(canvasElement);
    await expect(host.shadowRoot!.querySelector('.value')).toHaveTextContent('Not available yet');
    await expect(copyButton(host)).toHaveAttribute('aria-disabled', 'true');
  },
};

export const HiddenLabel: Story = { name: 'Hidden label', args: { label: 'Link code', value: 'MRMT-4821', hideLabel: true } };

export const BesideAField: Story = {
  name: 'Beside a real field',
  render: () => html`<div class="mm-stack" style="--mm-gap:var(--space-4);max-width:480px;display:grid;gap:var(--space-4)">
    <mm-copy-value label="Issuer" value=${ISSUER}></mm-copy-value>
    <mm-copy-value label="Key set URL" value=${JWKS}></mm-copy-value>
    <mm-copy-value label="Subject" value="pipeline:shop-grafana"></mm-copy-value>
    <mm-text-field label="Host" value="https://grafana.shop.internal"></mm-text-field>
  </div>`,
};

export const RightToLeft: Story = {
  name: 'Right to left',
  parameters: { dir: 'rtl' },
  args: { label: 'المُصدِر' },
  play: async ({ canvasElement }) => {
    await expect(valueIn(canvasElement).shadowRoot!.querySelector('.value')).toHaveAttribute('dir', 'ltr');
  },
};

export const BothThemes: Story = {
  name: 'Both themes',
  render: () =>
    themes(html`<div style="display:grid;gap:var(--space-4)">
      <mm-copy-value label="Issuer" value=${ISSUER}></mm-copy-value>
      <mm-copy-value label="Callback URL" value=${CALLBACK} truncate></mm-copy-value>
    </div>`),
};
