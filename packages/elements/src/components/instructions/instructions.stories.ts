import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, waitFor } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/instructions.js';
import '@marmotdata/elements/text-field.js';
import '@marmotdata/elements/copy-button.js';
import '@marmotdata/elements/text.js';

const callback = 'https://marmot.example.com/api/v1/integrations/github/app/oauth';

const githubApp = () =>
  html`<mm-instructions style="max-width:560px">
    <mm-instruction heading="Set the callback URL on your App">
      <mm-text-field label="Callback URL" readonly mono value=${callback}>
        <mm-copy-button slot="suffix" size="sm" value=${callback} label="Copy callback URL"></mm-copy-button>
      </mm-text-field>
      <mm-text block variant="caption" tone="secondary">Leave webhooks off.</mm-text>
    </mm-instruction>
    <mm-instruction heading="Paste the App ID and client ID">
      <mm-text-field label="App ID" mono value="1284019"></mm-text-field>
      <mm-text-field label="Client ID" mono value="Iv23liOrdersDaily"></mm-text-field>
    </mm-instruction>
    <mm-instruction heading="Generate a client secret and paste it">
      <mm-text-field type="password" label="Client secret"></mm-text-field>
    </mm-instruction>
  </mm-instructions>`;

const stepped = () =>
  html`<mm-instructions style="max-width:560px">
    <mm-instruction heading="Set the callback URL on your App" state="done">
      <mm-text-field label="Callback URL" readonly mono value=${callback}>
        <mm-copy-button slot="suffix" size="sm" value=${callback} label="Copy callback URL"></mm-copy-button>
      </mm-text-field>
    </mm-instruction>
    <mm-instruction
      heading="Paste the App ID and client ID"
      state="done"
      summary="App ID 1284019 · Client ID Iv23liOr…"
    >
      <mm-text-field label="App ID" mono value="1284019"></mm-text-field>
      <mm-text-field label="Client ID" mono value="Iv23liOrdersDaily"></mm-text-field>
    </mm-instruction>
    <mm-instruction heading="Generate a client secret and paste it" state="current">
      <mm-text-field type="password" label="Client secret"></mm-text-field>
    </mm-instruction>
    <mm-instruction heading="Upload the private key" state="upcoming">
      <mm-text-field label="Private key" mono></mm-text-field>
    </mm-instruction>
  </mm-instructions>`;

const settle = async (root: Element) => {
  const steps = [...root.querySelectorAll('mm-instruction')];
  for (const s of steps) await s.updateComplete;
  return steps;
};
const shown = (step: Element) =>
  getComputedStyle(step.shadowRoot!.querySelector('[part="content"]')!).display !== 'none';

const meta: Meta = {
  title: 'Components/Layout/Instructions',
  component: 'mm-instructions',
  subcomponents: { Instruction: 'mm-instruction' } as never,
  render: githubApp,
  parameters: {
    docs: {
      description: {
        component:
          "Numbered steps a person follows in order, usually somewhere else first (setting up an existing GitHub App). When the page can check a step (a value entered, a file uploaded), set `state` on each step so finished steps fold away to a summary and a rail joins the numbers; steps the page can't check stay stateless. Use `mm-stepper` for a multi-page flow and a plain stack for fields filled in any order.",
      },
    },
    usage: {
      html: `<mm-instructions>
  <mm-instruction heading="Set the callback URL on your App">
    <mm-text-field label="Callback URL" readonly mono value="https://marmot.example.com/api/v1/integrations/github/app/oauth"></mm-text-field>
  </mm-instruction>
  <mm-instruction heading="Paste the App ID and client ID">
    <mm-text-field label="App ID" mono></mm-text-field>
  </mm-instruction>
</mm-instructions>

<!-- Steps the page can check: done steps fold to a summary -->
<mm-instructions>
  <mm-instruction heading="Paste the App ID" state="done" summary="App ID 1284019">…</mm-instruction>
  <mm-instruction heading="Paste the client secret" state="current">…</mm-instruction>
  <mm-instruction heading="Upload the private key" state="upcoming">…</mm-instruction>
</mm-instructions>`,
      react: `import { MmInstructions, MmInstruction, MmTextField } from '@marmotdata/react';

<MmInstructions>
  <MmInstruction heading="Set the callback URL on your App">
    <MmTextField label="Callback URL" readonly mono value={callbackURL} />
  </MmInstruction>
  <MmInstruction heading="Paste the App ID and client ID" state={appId ? 'done' : 'current'} summary={\`App ID \${appId}\`}>
    <MmTextField label="App ID" mono />
  </MmInstruction>
</MmInstructions>`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/instructions.js';
  import '@marmotdata/elements/text-field.js';
</script>

<mm-instructions>
  <mm-instruction heading="Set the callback URL on your App">
    <mm-text-field label="Callback URL" readonly mono value={callbackURL}></mm-text-field>
  </mm-instruction>
  <mm-instruction heading="Paste the App ID and client ID" state={appId ? 'done' : 'current'} summary={\`App ID \${appId}\`}>
    <mm-text-field label="App ID" mono></mm-text-field>
  </mm-instruction>
</mm-instructions>`,
    },
  },
};
export default meta;
type Story = StoryObj;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('mm-instructions')!;
    await expect(list.getAttribute('role')).toBe('list');
    const steps = [...canvasElement.querySelectorAll('mm-instruction')];
    for (const s of steps) await s.updateComplete;
    await expect(steps.map((s) => s.getAttribute('role'))).toEqual(['listitem', 'listitem', 'listitem']);
    // The number is drawn for sight only: the list position is what assistive technology reads.
    const markers = steps.map((s) => s.shadowRoot!.querySelector('[part="marker"]')!);
    await expect(markers.map((m) => m.textContent)).toEqual(['1', '2', '3']);
    await expect(markers.every((m) => m.getAttribute('aria-hidden') === 'true')).toBe(true);
  },
};

export const Renumbers: Story = {
  name: 'Renumbers when a step is added',
  render: () =>
    html`<mm-instructions>
      <mm-instruction heading="Open your App's settings on GitHub"></mm-instruction>
      <mm-instruction heading="Generate a private key"></mm-instruction>
    </mm-instructions>`,
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('mm-instructions')!;
    const first = document.createElement('mm-instruction');
    first.heading = 'Choose who owns the App';
    list.prepend(first);
    await new Promise((r) => setTimeout(r));
    const steps = [...list.querySelectorAll('mm-instruction')];
    for (const s of steps) await s.updateComplete;
    await expect(steps.map((s) => s.index)).toEqual([1, 2, 3]);
  },
};

export const HeadingOnly: Story = {
  name: 'Headings only',
  render: () =>
    html`<mm-instructions style="--mm-instructions-gap:var(--space-4)">
      <mm-instruction heading="Open Settings, then Developer settings, then GitHub Apps"></mm-instruction>
      <mm-instruction heading="Choose your App and open Permissions"></mm-instruction>
      <mm-instruction heading="Grant read and write access to Contents"></mm-instruction>
    </mm-instructions>`,
  play: async ({ canvasElement }) => {
    const step = canvasElement.querySelector('mm-instruction')!;
    await step.updateComplete;
    await expect(getComputedStyle(step.shadowRoot!.querySelector('[part="content"]')!).display).toBe('none');
  },
};

export const Overflowing: Story = {
  name: 'Overflowing content',
  render: () =>
    html`<div style="width:280px;border:1px dashed var(--mm-rule);padding:var(--space-3)">
      <mm-instructions>
        <mm-instruction
          heading="Set the callback URL to mrn://postgresql/table/shop.public.orders_daily_with_a_long_suffix"
        ></mm-instruction>
        <mm-instruction heading="Paste the App ID">
          <mm-text-field label="App ID" mono value="1284019"></mm-text-field>
        </mm-instruction>
      </mm-instructions>
    </div>`,
};

export const Stepped: Story = {
  name: 'Stepped (done, current, upcoming)',
  render: stepped,
  play: async ({ canvasElement }) => {
    const [first, ids, secret, key] = await settle(canvasElement);
    const list = canvasElement.querySelector('mm-instructions')!;
    await waitFor(() => expect(list).toHaveAttribute('stepped'));
    // Shape says the state: a check when done, the number otherwise.
    await expect(ids!.shadowRoot!.querySelector('[part="marker"] mm-icon[name="check"]')).not.toBeNull();
    await expect(secret!.shadowRoot!.querySelector('[part="marker"]')!.textContent).toBe('3');
    // And words say it again for screen readers.
    const words = [first, ids, secret, key].map((s) =>
      s!.shadowRoot!.querySelector('.heading .visually-hidden')!.textContent!.trim(),
    );
    await expect(words).toEqual([', Done', ', Done', ', Current step', ', Not started']);
    await expect(secret).toHaveAttribute('aria-current', 'step');
    await expect(ids).not.toHaveAttribute('aria-current');
    // Done and upcoming fold; the current step is open.
    await expect([first, ids, secret, key].map((s) => shown(s!))).toEqual([false, false, true, false]);
    await expect(ids!.shadowRoot!.querySelector('[part="summary"]')!.textContent).toBe(
      'App ID 1284019 · Client ID Iv23liOr…',
    );
    // The rail runs from every step but the last, burnt sienna below done steps.
    const rail = (s: Element) => getComputedStyle(s.shadowRoot!.querySelector('.rail')!);
    await expect(rail(first!).display).toBe('block');
    await expect(rail(key!).display).toBe('none');
    await expect(rail(ids!).backgroundColor).not.toBe(rail(secret!).backgroundColor);
  },
};

const onToggle = fn();

export const EditDoneStep: Story = {
  name: 'Keyboard: edit a done step',
  render: () => html`<div @mm-toggle=${(e: CustomEvent) => onToggle(e.detail)}>${stepped()}</div>`,
  play: async ({ canvasElement }) => {
    onToggle.mockClear();
    const [first, ids] = await settle(canvasElement);
    const edit = (s: Element) => s.shadowRoot!.querySelector('mm-button')!;
    // Folded content is out of the tab order: Tab goes Edit, Edit, then the current step's field.
    await tab();
    await expect(deepActive()).toBe(edit(first!).shadowRoot!.querySelector('button'));
    await tab();
    await expect(deepActive()).toBe(edit(ids!).shadowRoot!.querySelector('button'));
    await press('{Enter}');
    await expect(onToggle).toHaveBeenCalledWith({ open: true });
    await ids!.updateComplete;
    await expect(ids).toHaveAttribute('open');
    await expect(shown(ids!)).toBe(true);
    await expect(edit(ids!).textContent!.trim()).toMatch(/^Close/);
    // Focus stays on the button, and the opened fields come next.
    await tab();
    await expect(deepActive()?.closest('mm-text-field') ?? (deepActive()?.getRootNode() as ShadowRoot).host).toBe(
      ids!.querySelector('mm-text-field'),
    );
    await tab(true);
    await press('{Enter}');
    await ids!.updateComplete;
    await expect(shown(ids!)).toBe(false);
  },
};

export const HeldWhileFocused: Story = {
  name: 'Stays open while focused',
  render: () =>
    html`<mm-instructions style="max-width:560px">
      <mm-instruction heading="Paste the App ID" state="current">
        <mm-text-field label="App ID" mono></mm-text-field>
      </mm-instruction>
      <mm-instruction heading="Paste the client secret" state="upcoming">
        <mm-text-field type="password" label="Client secret"></mm-text-field>
      </mm-instruction>
    </mm-instructions>`,
  play: async ({ canvasElement }) => {
    const [id, secret] = await settle(canvasElement);
    await tab();
    // The page marks the step done as the person types: it must not fold under the cursor.
    id!.state = 'done';
    secret!.state = 'current';
    await id!.updateComplete;
    await expect(shown(id!)).toBe(true);
    // Once focus moves on, it folds.
    secret!.focus();
    await waitFor(() => expect(shown(id!)).toBe(false));
  },
};

export const RightToLeft: Story = { parameters: { dir: 'rtl' } };

export const BothThemes: Story = { render: () => themes(githubApp()) };

export const SteppedBothThemes: Story = { name: 'Stepped, both themes', render: () => themes(stepped()) };

export const SteppedRightToLeft: Story = {
  name: 'Stepped, right to left',
  render: stepped,
  parameters: { dir: 'rtl' },
};
