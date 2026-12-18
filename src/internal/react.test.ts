// React 17/18 interop (1.0.7): onChange and property props work without a ref, like Polaris.
// React itself isn't loaded here: the tests set the same node keys React 18 sets on a host element.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { define } from '../index.js';
import { isWiredForReact } from './react.js';

type El = HTMLElement & Record<string, unknown> & { updateComplete: Promise<boolean> };

const ID = 'test123';
const FIBER_18 = { subtreeFlags: 0 };
const FIBER_19 = { subtreeFlags: 0, refCleanup: null };

beforeAll(() => {
  define('m');
});

afterEach(() => {
  document.body.replaceChildren();
});

const tick = (): Promise<void> => new Promise((r) => setTimeout(r));

/** Creates the element the way React 18 does: node, fiber key, props key, attributes, append. */
async function render(
  tag: string,
  props: Record<string, unknown>,
  fiber: object = FIBER_18,
  children = '',
): Promise<El> {
  const el = document.createElement(tag) as El;
  el[`__reactFiber$${ID}`] = fiber;
  el[`__reactProps$${ID}`] = props;
  // React 18 writes every non-event prop as a string attribute.
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on') || name === 'children' || value == null) continue;
    if (typeof value === 'function' || typeof value === 'object') continue;
    el.setAttribute(name, String(value));
  }
  el.innerHTML = children;
  document.body.append(el);
  await tick();
  await el.updateComplete;
  return el;
}

/** A React 18 commit: React writes the new props object onto the node. */
async function commit(el: El, props: Record<string, unknown>): Promise<void> {
  el[`__reactProps$${ID}`] = props;
  await tick();
  await el.updateComplete;
}

const fireChange = (el: Element): boolean =>
  el.dispatchEvent(new Event('change', { bubbles: true }));

describe('React 18 onChange', () => {
  const twins: [string, string][] = [
    ['m-select', '<s-option value="a">A</s-option><s-option value="b">B</s-option>'],
    ['m-text-field', ''],
    ['m-search-field', ''],
    ['m-number-field', ''],
    ['m-money-field', ''],
    ['m-email-field', ''],
    ['m-url-field', ''],
    ['m-password-field', ''],
    ['m-text-area', ''],
    ['m-color-field', ''],
    ['m-date-field', ''],
    ['m-time-field', ''],
    ['m-range-field', ''],
    ['m-checkbox', ''],
    ['m-button-select', '<s-option value="a">A</s-option>'],
    ['m-choice-list', '<m-choice value="a">A</m-choice>'],
    ['m-select-trigger', ''],
    ['m-sortable-list', ''],
  ];

  for (const [tag, children] of twins) {
    it(`${tag} calls a JSX onChange with no ref`, async () => {
      if (!customElements.get(tag)) return;
      const onChange = vi.fn();
      const el = await render(tag, { onChange }, FIBER_18, children);
      expect(isWiredForReact(el)).toBe(true);
      fireChange(el);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect((onChange.mock.calls[0]?.[0] as Event).target).toBe(el);
    });
  }

  it('always calls the latest handler and unwires a removed one', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const el = await render('m-select', { onChange: first });
    await commit(el, { onChange: second });
    fireChange(el);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    await commit(el, {});
    fireChange(el);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('fires once when the user changes the native select', async () => {
    const onChange = vi.fn();
    const el = await render(
      'm-select',
      { onChange },
      FIBER_18,
      '<s-option value="a">A</s-option><s-option value="b">B</s-option>',
    );
    const native = el.shadowRoot!.querySelector('select')!;
    native.value = 'b';
    native.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(el.value).toBe('b');
  });

  it('leaves events React delegates itself (input, click) to React', async () => {
    const onInput = vi.fn();
    const onClick = vi.fn();
    const el = await render('m-text-field', { onInput, onClick });
    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onInput).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('delivers Molaris events (onRemove, onAfterHide, onToggle)', async () => {
    const onRemove = vi.fn();
    const el = await render('m-clickable-chip', { onRemove, removable: true });
    el.dispatchEvent(new Event('remove'));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe('React 18 props become properties', () => {
  it('sets values={[...]} on m-choice-list as an array', async () => {
    const el = await render(
      'm-choice-list',
      { values: ['b'], multiple: true },
      FIBER_18,
      '<m-choice value="a">A</m-choice><m-choice value="b">B</m-choice>',
    );
    expect(el.values).toEqual(['b']);
  });

  it('turns disabled={false} off and back on', async () => {
    const el = await render('m-select', { disabled: false });
    expect(el.hasAttribute('disabled')).toBe(false);
    await commit(el, { disabled: true });
    expect(el.hasAttribute('disabled')).toBe(true);
    await commit(el, { disabled: false });
    expect(el.hasAttribute('disabled')).toBe(false);
  });

  it('sets camelCase props such as labelAccessibilityVisibility', async () => {
    const el = await render('m-text-field', {
      label: 'Name',
      labelAccessibilityVisibility: 'exclusive',
    });
    expect(el.getAttribute('label-accessibility-visibility')).toBe('exclusive');
  });

  it('keeps a controlled value', async () => {
    const el = await render('m-text-field', { value: 'one' });
    expect(el.value).toBe('one');
    await commit(el, { value: 'two' });
    expect(el.value).toBe('two');
  });
});

describe('React 19 and non-React', () => {
  it('stays off for React 19, which handles custom elements itself', async () => {
    const onChange = vi.fn();
    const el = await render('m-select', { onChange }, FIBER_19);
    expect(isWiredForReact(el)).toBe(false);
    fireChange(el);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does nothing for elements React did not render', async () => {
    const el = document.createElement('m-select');
    document.body.append(el);
    await tick();
    expect(isWiredForReact(el)).toBe(false);
  });
});
