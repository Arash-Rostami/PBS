// @vitest-environment node
import { createElement } from 'react';
import { vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from '../../src/App';
import { VIEW_IDS, viewMeta } from '../../src/lib/views';
import { t } from '../../src/lib/lang';

describe('server rendering', () => {
  beforeAll(() => vi.stubGlobal('navigator', undefined));
  afterAll(() => vi.unstubAllGlobals());

  it.each(VIEW_IDS)('renders the %s section without a browser', (id) => {
    const html = renderToString(createElement(App, { initialView: id }));
    expect(html).toContain('<h1');
    expect(viewMeta(id).title).toContain(t('fa', 'app.brand'));
  });
});
