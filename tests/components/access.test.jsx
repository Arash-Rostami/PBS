import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { ProposalModal } from '../../src/components/ProposalModal';
import { VIEW_IDS } from '../../src/lib/views';

const named = (el) => Boolean(
  el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')
  || el.labels?.length || el.textContent.trim() || el.querySelector('img[alt]:not([alt=""])')
);

const unnamed = (root) => [
  ...[...root.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea')].filter((el) => !named(el)),
  ...root.querySelectorAll('img:not([alt])'),
].map((el) => el.outerHTML.slice(0, 120));

describe('screen reader names', () => {
  it.each(VIEW_IDS)('%s has a name on every control and image', (view) => {
    const { container } = render(<App initialView={view} />);
    expect(unnamed(container)).toEqual([]);
  });

  it.each(['winterra', 'porterra', 'dataterra'])('%s product page has a name on every control and image', (id) => {
    const html = readFileSync(resolve(`public/products/${id}.html`), 'utf8');
    const page = new DOMParser().parseFromString(html, 'text/html');
    expect(unnamed(page.body)).toEqual([]);
    expect(page.querySelector('main')).not.toBeNull();
  });
});

describe('catalogue buttons', () => {
  it.each(['dataterra', 'porterra', 'winterra'])('%s product page opens its PDF in a new tab', (id) => {
    const page = new DOMParser().parseFromString(readFileSync(resolve(`public/products/${id}.html`), 'utf8'), 'text/html');
    const links = [...page.querySelectorAll('a[href$=".pdf"]')];
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((a) => a.target !== '_blank' || a.hasAttribute('download'))).toEqual([]);
  });

  it('a section button opens the form with that product chosen instead of leaving the page', async () => {
    render(<App initialView="web-apps" />);
    fireEvent.click(document.querySelector('main button:not([disabled]) [data-icon="download"]').closest('button'));
    const select = await screen.findByRole('combobox');
    expect(select.value).toBe('winterra');
    expect([...select.options].filter((option) => !option.disabled).map((option) => option.value)).toEqual(['winterra']);
    fireEvent.click(document.querySelector('footer button[aria-label="دانلود کاتالوگ"], footer button[aria-label="کاتالوگ"]'));
    expect([...select.options].every((option) => !option.disabled || option.value === 'porterra')).toBe(true);
    expect(document.querySelector('main a[href$=".pdf"]')).toBeNull();
  });
});

describe('lite view', () => {
  it('shows videos by default, drops them on request and remembers the choice', () => {
    localStorage.clear();
    const { container, unmount } = render(<App initialView="home" />);
    expect(container.querySelector('video').getAttribute('preload')).toBe('none');
    fireEvent.click(container.querySelector('header button[aria-label="رندر سبک"]'));
    expect(container.querySelector('video')).toBeNull();
    unmount();
    expect(render(<App initialView="home" />).container.querySelector('video')).toBeNull();
    localStorage.clear();
  });
});

describe('slow connection', () => {
  it('ProposalModal stays busy and sends once while the server has not answered', async () => {
    const send = vi.fn(() => new Promise(() => {}));
    vi.stubGlobal('fetch', send);
    const { container } = render(<ProposalModal isOpen onClose={() => {}} lang="en" />);
    const values = ['Test User', 'Test', 'a@b.co', '09123456789'];
    container.querySelectorAll('input').forEach((input, i) => fireEvent.change(input, { target: { value: values[i] } }));
    const button = container.querySelector('button[type="submit"]');
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button.disabled).toBe(true);
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).toBeNull();
    vi.unstubAllGlobals();
  });
});
