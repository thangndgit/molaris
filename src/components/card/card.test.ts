import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(html: string): Promise<HTMLElement> {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  await Promise.all([...host.querySelectorAll('m-card')].map((el) => (el as El).updateComplete));
  return host;
}

const part = (el: Element, selector: string) => el.shadowRoot!.querySelector(selector) as HTMLElement;

describe('m-card', () => {
  it('puts the header inside the card', async () => {
    const host = await mount('<m-card heading="Variants"><p>Body</p></m-card>');
    const card = host.querySelector('m-card')!;
    const section = part(card, '.section');
    expect(section.className).toBe('section pad-base base');
    expect(part(card, '.header').parentElement).toBe(part(card, '.card'));
    expect(part(card, '.header').hidden).toBe(false);
    expect(part(card, '.heading').textContent).toBe('Variants');
    expect(part(card, '.heading').getAttribute('aria-level')).toBe('2');
    expect(section.getAttribute('aria-labelledby')).toBe(part(card, '.heading').id);
    host.remove();
  });

  it('hides the header and footer when they are empty', async () => {
    const host = await mount('<m-card><p>Body</p></m-card>');
    const card = host.querySelector('m-card')!;
    expect(part(card, '.header').hidden).toBe(true);
    expect(part(card, '.footer').hidden).toBe(true);
    expect(part(card, '.section').hasAttribute('aria-labelledby')).toBe(false);
    host.remove();
  });

  it('shows actions and footer when slotted', async () => {
    const host = await mount('<m-card><s-button slot="actions">Edit</s-button><p>Body</p><s-button slot="footer">Save</s-button></m-card>');
    const card = host.querySelector('m-card')!;
    expect(part(card, '.header').hidden).toBe(false);
    expect(part(card, '.heading').hidden).toBe(true);
    expect(part(card, '.actions').hidden).toBe(false);
    expect(part(card, '.footer').hidden).toBe(false);
    host.remove();
  });

  it('updates when slotted content changes', async () => {
    const host = await mount('<m-card heading="Notes"><p>Body</p></m-card>');
    const card = host.querySelector('m-card') as unknown as El;
    const button = document.createElement('s-button');
    button.slot = 'footer';
    (card as unknown as HTMLElement).append(button);
    await new Promise((r) => setTimeout(r, 0));
    await card.updateComplete;
    expect(part(card as unknown as Element, '.footer').hidden).toBe(false);
    host.remove();
  });

  it('stays a full card when nested; only the heading level changes', async () => {
    const host = await mount('<m-card heading="Product"><m-card heading="Media"></m-card></m-card>');
    const inner = host.querySelectorAll('m-card')[1]!;
    const section = part(inner, '.section');
    expect(section.className).toBe('section pad-base base');
    expect(part(inner, '.header').parentElement).toBe(part(inner, '.card'));
    expect(part(inner, '.heading').getAttribute('aria-level')).toBe('3');
    host.remove();
  });

  it('counts an s-section as a parent for the heading level', async () => {
    const host = await mount('<s-section><m-card heading="Inside"></m-card></s-section>');
    expect(part(host.querySelector('m-card')!, '.heading').getAttribute('aria-level')).toBe('3');
    host.remove();
  });

  it('goes back to heading level 2 when it leaves its parent', async () => {
    const host = await mount('<m-card><m-card heading="Moved"></m-card></m-card>');
    const inner = host.querySelectorAll('m-card')[1] as unknown as El;
    host.append(inner as unknown as Node);
    await inner.updateComplete;
    expect(part(inner as unknown as Element, '.heading').getAttribute('aria-level')).toBe('2');
    host.remove();
  });

  it('applies padding and background', async () => {
    const host = await mount('<m-card padding="none" background="subdued"></m-card><m-card padding="tight" background="loud"></m-card>');
    const cards = [...host.querySelectorAll('m-card')];
    const a = cards[0]!;
    const b = cards[1]!;
    expect(part(a, '.section').classList.contains('pad-none')).toBe(true);
    expect(part(a, '.section').classList.contains('subdued')).toBe(true);
    // unknown values fall back to the defaults
    expect(part(b, '.section').classList.contains('pad-base')).toBe(true);
    expect(part(b, '.section').classList.contains('base')).toBe(true);
    host.remove();
  });

  it('names the region with accessibility-label and hides the visible heading from screen readers', async () => {
    const host = await mount('<m-card heading="Variants" accessibility-label="Product variants"></m-card>');
    const card = host.querySelector('m-card')!;
    expect(part(card, '.section').getAttribute('aria-label')).toBe('Product variants');
    expect(part(card, '.section').hasAttribute('aria-labelledby')).toBe(false);
    expect(part(card, '.heading').hasAttribute('aria-hidden')).toBe(true);
    host.remove();
  });

  it('reflects props and accepts camelCase attributes', async () => {
    const host = await mount('<m-card accessibilityLabel="Region"></m-card>');
    const card = host.querySelector('m-card') as unknown as El;
    expect(card.accessibilityLabel).toBe('Region');
    expect(card.padding).toBe('base');
    card.heading = 'Set by property';
    await card.updateComplete;
    expect(part(card as unknown as Element, '.heading').textContent).toBe('Set by property');
    host.remove();
  });
});