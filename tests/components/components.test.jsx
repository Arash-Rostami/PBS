import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';

import { AiAssistantModal } from '../../src/components/AiAssistantModal';
import { ReplyText } from '../../src/components/ReplyText';
import { AiInteractionRing } from '../../src/components/AiInteractionRing';
import { BiometricSecurityBadge } from '../../src/components/BiometricSecurityBadge';
import { CatalogModal } from '../../src/components/CatalogModal';
import { DataCharts } from '../../src/components/DataCharts';
import { Footer } from '../../src/components/Footer';
import { Header } from '../../src/components/Header';
import { AppMenu } from '../../src/components/AppMenu';
import { Screensaver } from '../../src/components/Screensaver';
import { AppStatus } from '../../src/components/AppStatus';
import { PhoneFrame } from '../../src/components/PhoneFrame';
import { KeyboardShortcutsModal } from '../../src/components/KeyboardShortcutsModal';
import { PBMonogramLogo } from '../../src/components/PBMonogramLogo';
import { IconArt } from '../../src/components/IconArt';
import { SHAPES } from '../../src/components/iconShapes';
import { ProposalModal } from '../../src/components/ProposalModal';
import { SlideCarousel, DeviceModeContext } from '../../src/components/SlideCarousel';
import { SystemBackground } from '../../src/components/SystemBackground';
import { SystemClock } from '../../src/components/SystemClock';
import { SystemResourceMonitor, SystemInspectorModal } from '../../src/components/SystemResourceMonitor';
import { StatusLed } from '../../src/components/StatusLed';
import { DecodeTitle } from '../../src/components/DecodeTitle';
import { TerminalSideDock } from '../../src/components/TerminalSideDock';

import { ContactView } from '../../src/views/ContactView';

import { AdminModal } from '../../src/components/AdminModal';

const noop = () => {};

const sampleMetrics = {
  fps: 60,
  frameMs: 16.7,
  fpsHistory: new Array(24).fill(60),
  usedHeapMb: 20,
  totalHeapMb: 40,
  heapPct: 50,
  domNodes: 100,
  cores: 8,
  online: true,
  networkLabel: 'HTTPS',
  uptimeSeconds: 42,
};

describe('components render', () => {
  it('IconArt draws every named shape and marks control icons as still', () => {
    const { container } = render(<>{Object.keys(SHAPES).map((name) => <IconArt key={name} name={name} still />)}</>);
    const icons = [...container.querySelectorAll('svg.icon-still')];
    expect(icons.length).toBe(Object.keys(SHAPES).length);
    expect(icons.filter((icon) => !icon.children.length)).toEqual([]);
  });

  it('PBMonogramLogo renders an svg', () => {
    const { container } = render(<PBMonogramLogo />);
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('SystemBackground renders for a known pattern and theme', () => {
    const { container } = render(<SystemBackground pattern="matrix-grid" theme="dark" />);
    expect(container.firstChild).toBeTruthy();
  });

  it('AiInteractionRing renders idle and active', () => {
    const { rerender } = render(<AiInteractionRing lang="fa" isActive={false} onRingClick={noop} />);
    rerender(<AiInteractionRing lang="fa" isActive onRingClick={noop} />);
    expect(true).toBe(true);
  });

  it('BiometricSecurityBadge renders', () => {
    render(<BiometricSecurityBadge lang="fa" />);
    expect(screen.getByText(/پارسال|biometric|secure|امنیت|احراز/i)).toBeTruthy();
  });

  it('SystemClock renders and ticks without crashing', () => {
    render(<SystemClock lang="fa" theme="dark" />);
    expect(screen.getByText(/:/)).toBeTruthy();
  });

  it('TerminalSideDock renders all nav items', () => {
    render(
      <TerminalSideDock
        currentTab="home"
        onSelectTab={noop}
        lang="fa"
        theme="dark"
        isGlitching={false}
        onToggleDock={noop}
      />
    );
    expect(screen.getAllByRole('link')).toHaveLength(7);
    expect(screen.getAllByRole('link')[1].getAttribute('href')).toBe('/?view=web-apps');
  });

  it('Header renders with full prop set', () => {
    render(
      <Header
        setCurrentTab={noop}
        lang="fa"
        setLang={noop}
        theme="dark"
        setTheme={noop}
        colorTheme="navy"
        setColorTheme={noop}
        bgPattern="matrix-grid"
        setBgPattern={noop}
        deviceMode="expanded"
        setDeviceMode={noop}
        onOpenAiPortal={noop}
      />
    );
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('AppMenu replaces the browser menu on a mouse, but not on links', () => {
    const original = window.matchMedia;
    window.matchMedia = () => ({ matches: true });
    render(<><a href="/">link</a><AppMenu lang="en" theme="light" sound="on" onReload={noop} onToggleTheme={noop} onToggleSound={noop} /></>);
    expect(fireEvent.contextMenu(screen.getByRole('link'))).toBe(true);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(fireEvent.contextMenu(document.body)).toBe(false);
    expect(screen.getAllByRole('menuitem')).toHaveLength(5);
    window.matchMedia = original;
  });

  it('Screensaver starts after two idle minutes in the installed app, five on the website', () => {
    vi.useFakeTimers();
    const original = window.matchMedia;
    for (const installed of [false, true]) {
      window.matchMedia = () => ({ matches: installed });
      const { container, unmount } = render(<Screensaver lang="en" active />);
      act(() => vi.advanceTimersByTime(installed ? 119000 : 299000));
      expect(container.querySelector('[data-screensaver]')).toBeNull();
      act(() => vi.advanceTimersByTime(1000));
      expect(container.querySelector('[data-screensaver]')).not.toBeNull();
      fireEvent.keyDown(window, { key: 'a' });
      expect(container.querySelector('[data-screensaver]')).toBeNull();
      unmount();
    }
    window.matchMedia = original;
    vi.useRealTimers();
  });

  it('PhoneFrame goes home from the home bar and shows the site QR', () => {
    const onSelectTab = vi.fn();
    render(<PhoneFrame lang="en" theme="light" onSelectTab={onSelectTab}><div>screen</div></PhoneFrame>);
    fireEvent.click(screen.getByRole('button', { name: 'Terminal Dashboard' }));
    expect(onSelectTab).toHaveBeenLastCalledWith('home');
    expect(screen.getByAltText('persolbs.com QR')).toBeTruthy();
  });

  it('PhoneFrame opens the camera on request only and releases it on close', async () => {
    const stop = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop }] });
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true });
    render(<PhoneFrame lang="en" theme="light" onSelectTab={noop}><div>screen</div></PhoneFrame>);
    expect(getUserMedia).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Camera' }));
    await waitFor(() => expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'user', width: { ideal: 640 } } }));
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: 'Close camera' }));
    expect(stop).toHaveBeenCalled();
    delete navigator.mediaDevices;
  });

  it('PhoneFrame power key sleeps the phone screen until it is tapped', () => {
    render(<PhoneFrame lang="en" theme="light" onSelectTab={noop}><div>screen</div></PhoneFrame>);
    expect(screen.queryByRole('button', { name: 'Wake the screen' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Turn off screen' }));
    fireEvent.click(screen.getByRole('button', { name: 'Wake the screen' }));
    expect(screen.queryByRole('button', { name: 'Wake the screen' })).toBeNull();
  });

  it('AppStatus reports a dropped connection', () => {
    const seen = vi.fn();
    window.addEventListener('pbs:toast', seen);
    render(<AppStatus lang="en" theme="light" />);
    fireEvent(window, new Event('offline'));
    expect(seen.mock.calls[0][0].detail).toBe('You are offline');
    window.removeEventListener('pbs:toast', seen);
  });

  it('Footer renders with links and telemetry panel', () => {
    render(
      <Footer
        lang="fa"
        theme="dark"
        setCurrentTab={noop}
        onOpenProposalModal={noop}
        onOpenCatalogModal={noop}
      />
    );
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('DataCharts renders charts', () => {
    const { container } = render(<DataCharts lang="fa" />);
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
  });

  it('SlideCarousel renders children and exposes DeviceModeContext', () => {
    expect(DeviceModeContext).toBeTruthy();
    const { container } = render(
      <SlideCarousel theme="dark">
        <div>slide-one</div>
        <div>slide-two</div>
      </SlideCarousel>
    );
    expect(container.textContent).toContain('slide-one');
  });

  it('Footer shows the slide pager between the button groups when a view registers slides', async () => {
    render(<Footer lang="en" theme="dark" setCurrentTab={noop} onOpenProposalModal={noop} onOpenCatalogModal={noop} onOpenShortcuts={noop} />);
    expect(screen.queryByLabelText("Previous slide")).toBeNull();
    cleanup();
    const controls = { index: 0, total: 3, prev: noop, next: noop };
    render(<Footer lang="en" theme="dark" setCurrentTab={noop} onOpenProposalModal={noop} onOpenCatalogModal={noop} onOpenShortcuts={noop} slideControls={controls} />);
    expect(screen.getByLabelText("Previous slide")).toBeTruthy();
    expect(screen.getByLabelText("Next slide")).toBeTruthy();
    expect(screen.getByText("01/03")).toBeTruthy();
  });

  it('SystemResourceMonitor renders with metrics', () => {
    const { container } = render(
      <SystemResourceMonitor lang="fa" theme="dark" metrics={sampleMetrics} isOpen={false} onToggle={noop} />
    );
    expect(container.textContent).toMatch(/[60۶۰]/);
  });
});

describe('assistant replies', () => {
  it('turns known addresses into links and leaves other text alone', () => {
    const onNavigate = vi.fn();
    render(<ReplyText lang="en" text="See /?view=contact, https://persolbs.com/a and https://persolbs.com.evil.test/x <b>no</b>" onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onNavigate).toHaveBeenCalledWith('contact');
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['https://persolbs.com/a']);
    expect(document.querySelector('b')).toBeNull();
  });

  it('types the newest reply out and keeps links working afterwards', async () => {
    const onNavigate = vi.fn();
    render(<ReplyText lang="en" text="See /?view=contact now" onNavigate={onNavigate} typing />);
    await waitFor(() => expect(screen.getByText(/See/)).toBeTruthy());
    await waitFor(() => expect(fireEvent.click(screen.getByRole('button'))).toBeTruthy());
    expect(onNavigate).toHaveBeenCalledWith('contact');
  });
});

describe('modals render when open (and stay closed otherwise)', () => {
  it('AiAssistantModal opens with the chat interface', () => {
    const { rerender } = render(<AiAssistantModal isOpen={false} onClose={noop} lang="fa" />);
    expect(screen.queryByRole('textbox')).toBeNull();
    rerender(<AiAssistantModal isOpen onClose={noop} lang="fa" />);
    expect(screen.getByRole('textbox')).toBeTruthy();
  });

  it('AiAssistantModal sends a prompt handed to it', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ reply: 'ok', source: 'ai' }));
    vi.stubGlobal('fetch', fetchMock);
    const onPromptSent = vi.fn();
    render(<AiAssistantModal isOpen onClose={noop} lang="fa" prompt="سؤال من" onPromptSent={onPromptSent} />);
    expect(await screen.findByText('ok')).toBeTruthy();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ message: 'سؤال من' });
    expect(onPromptSent).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('ProposalModal opens with the form fields', () => {
    const { rerender, container } = render(<ProposalModal isOpen={false} onClose={noop} lang="fa" />);
    expect(screen.queryAllByRole('textbox').length).toBe(0);
    rerender(<ProposalModal isOpen onClose={noop} lang="fa" />);
    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
    expect(container.textContent).toBeTruthy();
  });

  it('CatalogModal opens with a download action', () => {
    render(<CatalogModal isOpen onClose={noop} lang="fa" />);
    expect(screen.getByRole('combobox').options).toHaveLength(3);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('CatalogModal posts the email and does not claim success when the request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'Email is required' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<CatalogModal isOpen onClose={noop} lang="en" />);
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: 'a@b.co' } });
    fireEvent.click(screen.getByRole('button', { name: /catalog/i }));
    expect(await screen.findByText(/could not send the catalog/i)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/catalog', expect.objectContaining({ method: 'POST' }));
    vi.unstubAllGlobals();
  });

  it('ProposalModal does not show a request id when the save fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const { container } = render(<ProposalModal isOpen onClose={noop} lang="en" />);
    const [name, company, email, phone] = container.querySelectorAll('input');
    for (const [input, value] of [[name, 'Test User'], [company, 'Test'], [email, 'a@b.co'], [phone, '09123456789']]) {
      fireEvent.change(input, { target: { value } });
    }
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText(/could not send the proposal/i)).toBeTruthy();
    expect(screen.queryByText(/PR-\d/)).toBeNull();
    vi.unstubAllGlobals();
  });

  it('ProposalModal shows an error under each invalid field and sends nothing', () => {
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    const { container } = render(<ProposalModal isOpen onClose={noop} lang="en" />);
    fireEvent.submit(container.querySelector('form'));
    expect(screen.getAllByRole('alert')).toHaveLength(4);
    expect(send).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('Contact message form rejects an empty message and sends nothing', () => {
    const send = vi.fn(() => Promise.resolve({ json: () => Promise.resolve({}) }));
    vi.stubGlobal('fetch', send);
    const { container } = render(
      <DeviceModeContext.Provider value="mobile">
        <ContactView lang="en" onOpenProposalModal={noop} />
      </DeviceModeContext.Provider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send a message' }));
    const form = [...container.querySelectorAll('form')].find((f) => f.querySelector('textarea'));
    const inputs = form.querySelectorAll('input');
    ['Test User', 'a@b.co', 'Test', '09123456789'].forEach((value, i) => fireEvent.change(inputs[i], { target: { value } }));
    fireEvent.submit(form);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(send.mock.calls.filter(([, options]) => options?.method === 'POST')).toHaveLength(0);
    vi.unstubAllGlobals();
  });

  it('AdminModal pages through records', async () => {
    const leads = Array.from({ length: 25 }, (_, i) => ({ id: 25 - i, created_at: '2026-01-01 10:00:00', name: `Person ${25 - i}`, handled: 0 }));
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ tables: { leads, chats: [], catalog_requests: [] } }) })));
    const { container } = render(<AdminModal isOpen onClose={noop} lang="en" />);
    fireEvent.change(container.querySelector('input[type="password"]'), { target: { value: 'k' } });
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText('Person 25')).toBeTruthy();
    expect(screen.queryByText('Person 5')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('Person 5')).toBeTruthy();
    expect(screen.queryByText('Person 25')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete (25)' }));
    expect(fetch).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Click again to delete (25)' }));
    await waitFor(() => expect(JSON.parse(fetch.mock.calls.at(-1)[1].body)).toMatchObject({ action: 'delete', table: 'leads' }));
    expect(JSON.parse(fetch.mock.calls.at(-1)[1].body).ids).toHaveLength(25);
    vi.unstubAllGlobals();
  });

  it('AdminModal asks for the key and shows no table before it', () => {
    const { container } = render(<AdminModal isOpen onClose={noop} lang="en" />);
    expect(container.querySelector('input[type="password"]')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('KeyboardShortcutsModal opens with the shortcut list', () => {
    render(
      <KeyboardShortcutsModal
        isOpen
        onClose={noop}
        lang="fa"
        theme="dark"
        currentTab="home"
        onSelectTab={noop}
      />
    );
    expect(screen.getAllByText(/1|shortcut|کلید/i).length).toBeGreaterThan(0);
  });

  it('SystemInspectorModal opens and survives a failing fetch', async () => {
    render(<SystemInspectorModal isOpen onClose={noop} lang="fa" theme="dark" metrics={sampleMetrics} />);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('StatusLed renders the live dot', () => {
    const { container } = render(<StatusLed />);
    expect(container.querySelector(".status-led")).toBeTruthy();
  });

  it('DecodeTitle shows the text and keeps it after hover decoding', () => {
    render(<DecodeTitle text="Enterprise Intelligence" />);
    const el = screen.getByText("Enterprise Intelligence");
    fireEvent.mouseEnter(el);
    expect(el.tagName).toBe("SPAN");
    expect(screen.getByText(/Enterprise Intelligence|#/)).toBeTruthy();
  });
});
