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

const part = (el: Element, selector: string) =>
  el.shadowRoot!.querySelector(selector) as HTMLElement;

describe('m-card', () => {
  it('puts the header inside the card', async () => {
    const host = await mount('<m-card heading="Variants"><p>Body</p></m-card>');
    const card = host.querySelector('m-card')!;
    const section = part(card, '.section');
    expect(section.className).toBe('section pad-base base');
    // Media sits beside the body; the header lives in the body so it stays with the content.
    expect(part(card, '.header').parentElement).toBe(part(card, '.body'));
    expect(part(card, '.body').parentElement).toBe(part(card, '.card'));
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
    const host = await mount(
      '<m-card><s-button slot="actions">Edit</s-button><p>Body</p><s-button slot="footer">Save</s-button></m-card>',
    );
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
    const host = await mount(
      '<m-card heading="Product"><m-card heading="Media"></m-card></m-card>',
    );
    const inner = host.querySelectorAll('m-card')[1]!;
    const section = part(inner, '.section');
    expect(section.className).toBe('section pad-base base');
    expect(part(inner, '.header').parentElement).toBe(part(inner, '.body'));
    expect(part(inner, '.body').parentElement).toBe(part(inner, '.card'));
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
    const host = await mount(
      '<m-card padding="none" background="subdued"></m-card><m-card padding="tight" background="loud"></m-card>',
    );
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
    const host = await mount(
      '<m-card heading="Variants" accessibility-label="Product variants"></m-card>',
    );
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

  it('places the media slot by media-placement, and leaves other images in the content', async () => {
    const host = await mount(
      '<m-card heading="Get started"><s-image slot="media" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""></s-image><s-image src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""></s-image><p>Body</p></m-card>',
    );
    const card = host.querySelector('m-card') as unknown as El;
    const [media, inline] = [...host.querySelectorAll('s-image')];
    const section = part(card, '.section');
    expect(part(card, '.media').hidden).toBe(false);
    expect(section.classList.contains('media-start')).toBe(true);
    expect(media!.getAttribute('objectfit')).toBe('cover');
    expect(inline!.hasAttribute('objectfit')).toBe(false);
    expect(inline!.assignedSlot?.name ?? '').toBe('');

    card.setAttribute('media-placement', 'top');
    await card.updateComplete;
    expect(section.classList.contains('media-top')).toBe(true);
    expect(section.classList.contains('media-start')).toBe(false);

    card.setAttribute('media-placement', 'end');
    await card.updateComplete;
    expect(section.classList.contains('media-end')).toBe(true);
    // end shows the image at its own ratio, so the cover this card set comes off
    expect(media!.hasAttribute('objectfit')).toBe(false);

    card.setAttribute('media-placement', 'sideways');
    await card.updateComplete;
    expect(section.classList.contains('media-start')).toBe(true);
    host.remove();
  });

  it('keeps an objectFit the media sets, and hides the media box when the slot is empty', async () => {
    const host = await mount(
      '<m-card media-placement="top"><s-image slot="media" objectfit="contain" alt=""></s-image><p>Body</p></m-card>',
    );
    const card = host.querySelector('m-card') as unknown as El;
    expect(host.querySelector('s-image')!.getAttribute('objectfit')).toBe('contain');
    host.querySelector('s-image')!.remove();
    await new Promise((r) => setTimeout(r, 0));
    await card.updateComplete;
    expect(part(card, '.media').hidden).toBe(true);
    expect(part(card, '.section').classList.contains('has-media')).toBe(false);
    host.remove();
  });

  it("starts the media wide beside the content, and puts it on top below Polaris' sm breakpoint (490px)", async () => {
    const host = await mount(
      '<m-card heading="Get started"><img slot="media" alt=""><p>Body</p></m-card>',
    );
    host.style.inlineSize = '800px';
    const card = host.querySelector('m-card') as unknown as El;
    await card.updateComplete;
    const media = part(card, '.media').getBoundingClientRect();
    const body = part(card, '.body').getBoundingClientRect();
    expect(Math.round(media.width)).toBe(320);
    expect(Math.round(body.top)).toBe(Math.round(media.top));
    host.style.inlineSize = '520px';
    expect(Math.round(part(card, '.body').getBoundingClientRect().top)).toBe(
      Math.round(part(card, '.media').getBoundingClientRect().top),
    );
    host.style.inlineSize = '480px';
    const narrowMedia = part(card, '.media').getBoundingClientRect();
    const narrowBody = part(card, '.body').getBoundingClientRect();
    expect(Math.round(narrowMedia.width)).toBe(480);
    expect(narrowBody.top).toBeGreaterThanOrEqual(narrowMedia.bottom - 1);
    host.remove();
  });

  it('adds a close button that fires a cancelable dismiss, then hides', async () => {
    const host = await mount('<m-card heading="Tips" dismissible><p>Body</p></m-card>');
    const card = host.querySelector('m-card') as unknown as El;
    const close = part(card, '.dismiss');
    expect(close.hidden).toBe(false);
    expect(part(card, '.actions').hidden).toBe(true);
    expect(close.querySelector('s-button')!.getAttribute('accessibilitylabel')).toBe('Dismiss');
    const events: string[] = [];
    card.addEventListener('afterhide', () => events.push('afterhide'));
    card.addEventListener('dismiss', (event) => {
      events.push('dismiss');
      if (events.length === 1) event.preventDefault();
    });
    (close.querySelector('s-button') as HTMLElement).click();
    expect(card.hidden).toBe(false);
    (card.dismiss as () => void).call(card);
    expect(card.hidden).toBe(true);
    expect(events).toEqual(['dismiss', 'dismiss', 'afterhide']);
    host.remove();
  });

  it('puts the close button on the corner, as m-banner, without showing the header', async () => {
    const host = await mount('<m-card dismissible><p>Body</p></m-card>');
    const card = host.querySelector('m-card') as unknown as El;
    const close = part(card, '.dismiss');
    expect(close.parentElement).toBe(part(card, '.section'));
    expect(getComputedStyle(close).position).toBe('absolute');
    expect(part(card, '.header').hidden).toBe(true);
    expect(part(card, '.section').classList.contains('dismissible')).toBe(true);
    card.removeAttribute('dismissible');
    await card.updateComplete;
    expect(close.hidden).toBe(true);
    host.remove();
  });
});
