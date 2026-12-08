import { attr, esc, FIELD_TONES } from '../shared.js';

/** Molaris-only: one tone for every nested field. Polaris side shows plain fields without a wrapper. */
export const toneContext = {
  label: 'Tone context',
  tagFor: (side) => (side === 'm' ? '<m-tone-context>' : 'no s- twin'),
  controls: [
    {
      key: 'tone',
      label: 'Tone',
      type: 'select',
      options: FIELD_TONES.filter((t) => t !== 'auto'),
      value: 'magic',
      mOnly: true,
    },
    { key: 'title', label: 'Product title', type: 'text', value: 'Linen overshirt' },
    {
      key: 'seo',
      label: 'SEO title',
      type: 'text',
      value: 'Relaxed linen overshirt | Summer collection',
    },
    {
      key: 'showIndicators',
      label: 'Show indicators',
      type: 'bool',
      value: true,
      mOnly: true,
      note: 'fields inherit the context tone; indicators mark AI suggestions',
    },
  ],
  markup(side, v) {
    const ind = v.showIndicators ? ' indicator indicator-label="Suggested by AI"' : '';
    const field = (label, value) => {
      const tag = `${side}-text-field`;
      const tone = side === 'm' ? '' : attr('tone', v.tone === 'auto' ? '' : v.tone);
      const extras = side === 'm' ? ind : tone;
      return `  <${tag} label="${esc(label)}" value="${esc(value)}"${extras}></${tag}>`;
    };
    if (side === 's') {
      return `${field(v.title, v.title)}\n${field('SEO title', v.seo)}`;
    }
    const t = v.tone === 'auto' ? '' : v.tone;
    return `<m-tone-context${attr('tone', t)}>\n${field(v.title, v.title)}\n${field('SEO title', v.seo)}\n</m-tone-context>`;
  },
};

export const toneContextPresets = [
  {
    id: 'default',
    label: 'Magic form',
    about:
      'Wrap two fields: they pick up the context tone without setting tone on each field. Polaris shows the same fields without a wrapper.',
    values: {},
  },
  {
    id: 'plain',
    label: 'Success tone',
    about:
      'Any non-magic tone works the same way: one attribute on the wrapper instead of on every field.',
    values: { tone: 'success', showIndicators: false },
  },
];
