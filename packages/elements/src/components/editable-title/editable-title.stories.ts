import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { deepActive, press, tab } from '../../../../../apps/storybook/src/support/keys.ts';
import { themes } from '../../../../../apps/storybook/src/support/themes.ts';
import '@marmotdata/elements/editable-title.js';
import type { MmEditableTitle } from './class.js';

type Args = { value: string; placeholder: string; label: string; level: number; disabled: boolean };

const onChange = fn();
const onInput = fn();

const meta: Meta<Args> = {
  title: 'Components/Forms/Editable title',
  component: 'mm-editable-title',
  args: { value: 'Morning cluster report', placeholder: 'Name this task', label: 'Name', level: 2, disabled: false },
  render: (a) =>
    html`<div style="max-width:640px">
      <mm-editable-title
        value=${a.value}
        placeholder=${a.placeholder}
        label=${a.label}
        level=${a.level}
        maxlength="255"
        ?disabled=${a.disabled}
        @mm-change=${(e: CustomEvent<{ value: string }>) => onChange(e.detail.value)}
        @mm-input=${(e: CustomEvent<{ value: string }>) => onInput(e.detail.value)}
      ></mm-editable-title>
    </div>`,
  parameters: {
    usage: {
      html: `<mm-editable-title label="Name" value="Morning cluster report" placeholder="Name this task"></mm-editable-title>`,
      react: `import { MmEditableTitle } from '@marmotdata/react';

<MmEditableTitle label="Name" value={name} placeholder="Name this task" onMmChange={(e) => setName(e.detail.value)} />`,
      svelte: `<script lang="ts">
  import '@marmotdata/elements/editable-title.js';
</script>

<mm-editable-title label="Name" value={name} placeholder="Name this task" onmm-change={(e) => (name = e.detail.value)}></mm-editable-title>`,
    },
  },
};
export default meta;
type Story = StoryObj<Args>;

const title = (root: HTMLElement) => root.querySelector('mm-editable-title') as MmEditableTitle;
const editButton = (root: HTMLElement) => title(root).shadowRoot!.querySelector('mm-button')!;
const editButtonInner = (root: HTMLElement) => editButton(root).shadowRoot!.querySelector('button')!;
const input = (root: HTMLElement) => title(root).shadowRoot!.querySelector('input');

export const Default: Story = {};
export const Empty: Story = { args: { value: '' } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const Focus: Story = {
  play: async ({ canvasElement }) => {
    await tab();
    await expect(deepActive()).toBe(editButtonInner(canvasElement));
  },
};
export const Editing: Story = {
  play: async ({ canvasElement }) => {
    title(canvasElement).edit();
    await title(canvasElement).updateComplete;
    await expect(input(canvasElement)).not.toBeNull();
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(title(canvasElement).shadowRoot!.querySelector('mm-button')).toBeNull();
    await userEvent.click(title(canvasElement).shadowRoot!.querySelector('h2')!);
    await expect(input(canvasElement)).toBeNull();
  },
};
export const Level1: Story = { name: 'Page level', args: { level: 1 } };
export const Overflowing: Story = {
  name: 'Overflowing content',
  render: (a) => html`<div style="width:280px">${meta.render!({ ...a, value: 'Check shop.orders.v2.dead_letter_queue_for_support_triage_agent every morning' }, {} as never)}</div>`,
};
export const RightToLeft: Story = { parameters: { dir: 'rtl' }, args: { value: 'تقرير الصباح', label: 'الاسم' } };
export const KeyboardRename: Story = {
  name: 'Keyboard: Enter renames, focus returns',
  play: async ({ canvasElement }) => {
    onChange.mockClear();
    onInput.mockClear();
    await tab();
    await press('{Enter}');
    await waitFor(() => expect(deepActive()).toBe(input(canvasElement)));
    await expect(input(canvasElement)).toHaveAccessibleName('Name');
    await press('Flux report');
    await expect(onInput).toHaveBeenLastCalledWith('Flux report');
    await press('{Enter}');
    await expect(onChange).toHaveBeenCalledWith('Flux report');
    await expect(title(canvasElement).value).toBe('Flux report');
    await waitFor(() => expect(deepActive()).toBe(editButtonInner(canvasElement)));
  },
};
export const KeyboardCancel: Story = {
  name: 'Keyboard: Escape keeps the old name',
  play: async ({ canvasElement }) => {
    onChange.mockClear();
    await tab();
    await press('{Space}');
    await waitFor(() => expect(deepActive()).toBe(input(canvasElement)));
    await press('Something else');
    await press('{Escape}');
    await expect(onChange).not.toHaveBeenCalled();
    await expect(title(canvasElement).value).toBe('Morning cluster report');
    await waitFor(() => expect(deepActive()).toBe(editButtonInner(canvasElement)));
  },
};
export const ClickToEdit: Story = {
  name: 'Click the heading, leave to keep',
  play: async ({ canvasElement }) => {
    onChange.mockClear();
    await userEvent.click(title(canvasElement).shadowRoot!.querySelector('h2')!);
    await waitFor(() => expect(deepActive()).toBe(input(canvasElement)));
    await press('Renamed');
    input(canvasElement)!.blur();
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('Renamed'));
  },
};
export const BothThemes: Story = {
  render: (a) =>
    themes(html`<div style="display:grid;gap:var(--space-4)">
      ${meta.render!(a, {} as never)} ${meta.render!({ ...a, value: '' }, {} as never)}
    </div>`),
};
