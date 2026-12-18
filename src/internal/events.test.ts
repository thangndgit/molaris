// Event model next to Polaris (1.0.7): the native input event crosses the shadow root as-is; change,
// which isn't composed, is dispatched again from the host, once.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { define } from '../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; value?: string; checked?: boolean };

beforeAll(() => {
  define('m');
});

afterEach(() => {
  document.body.replaceChildren();
});

async function make(html: string): Promise<El> {
  document.body.innerHTML = html;
  const el = document.body.firstElementChild as El;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r));
  return el;
}

function record(el: Element, type: string): Event[] {
  const seen: Event[] = [];
  el.addEventListener(type, (e) => seen.push(e));
  return seen;
}

describe('input passes through, change is re-dispatched once', () => {
  const cases: [string, string, (c: HTMLInputElement | HTMLSelectElement) => void][] = [
    [
      '<m-text-field label="A"></m-text-field>',
      'input',
      (c) => ((c as HTMLInputElement).value = 'x'),
    ],
    [
      '<m-text-area label="A"></m-text-area>',
      'textarea',
      (c) => ((c as HTMLInputElement).value = 'x'),
    ],
    [
      '<m-number-field label="A"></m-number-field>',
      'input',
      (c) => ((c as HTMLInputElement).value = '3'),
    ],
    [
      '<m-select label="A"><s-option value="a">A</s-option><s-option value="b">B</s-option></m-select>',
      'select',
      (c) => ((c as HTMLSelectElement).value = 'b'),
    ],
    [
      '<m-checkbox label="A"></m-checkbox>',
      'input',
      (c) => ((c as HTMLInputElement).checked = true),
    ],
  ];

  for (const [html, selector, edit] of cases) {
    const tag = /<([\w-]+)/.exec(html)![1];
    it(`${tag}: the host gets the native InputEvent and one change`, async () => {
      const el = await make(html);
      const control = el.shadowRoot!.querySelector(selector) as HTMLInputElement;
      const inputs = record(el, 'input');
      const changes = record(el, 'change');
      let valueSeenByListener: unknown;
      el.addEventListener('input', () => {
        valueSeenByListener = tag === 'm-checkbox' ? el.checked : el.value;
      });
      edit(control);
      const native = new InputEvent('input', {
        bubbles: true,
        composed: true,
        inputType: 'insertText',
        data: 'x',
      });
      control.dispatchEvent(native);
      control.dispatchEvent(new Event('change', { bubbles: true }));
      expect(inputs).toHaveLength(1);
      expect(inputs[0]).toBe(native);
      expect((inputs[0] as InputEvent).inputType).toBe('insertText');
      expect(inputs[0]!.target).toBe(el);
      expect(valueSeenByListener).toBe(tag === 'm-checkbox' ? true : control.value);
      expect(changes).toHaveLength(1);
      expect(changes[0]!.target).toBe(el);
    });
  }

  it('m-choice-list input is composed like the other fields', async () => {
    const el = await make(
      '<m-choice-list label="A"><m-choice value="a">A</m-choice></m-choice-list>',
    );
    const inputs = record(el, 'input');
    const radio =
      el.shadowRoot!.querySelector('input') ??
      el.querySelector('m-choice')!.shadowRoot!.querySelector('input');
    radio!.click();
    await new Promise((r) => setTimeout(r));
    expect(inputs.length).toBeGreaterThan(0);
    expect(inputs.every((e) => e.composed)).toBe(true);
  });
});
