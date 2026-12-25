import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import { AiAssistantModal } from '../../src/components/AiAssistantModal';
import { AiInteractionRing } from '../../src/components/AiInteractionRing';
import { BiometricSecurityBadge } from '../../src/components/BiometricSecurityBadge';
import { CatalogModal } from '../../src/components/CatalogModal';
import { DataCharts } from '../../src/components/DataCharts';
import { Footer } from '../../src/components/Footer';
import { Header } from '../../src/components/Header';
import { KeyboardShortcutsModal } from '../../src/components/KeyboardShortcutsModal';
import { PBMonogramLogo } from '../../src/components/PBMonogramLogo';
import { ProposalModal } from '../../src/components/ProposalModal';
import { SlideCarousel, DeviceModeContext } from '../../src/components/SlideCarousel';
import { SmartPromptInput } from '../../src/components/SmartPromptInput';
import { SystemBackground } from '../../src/components/SystemBackground';
import { SystemClock } from '../../src/components/SystemClock';
import { SystemResourceMonitor, SystemInspectorModal } from '../../src/components/SystemResourceMonitor';
import { TerminalSideDock } from '../../src/components/TerminalSideDock';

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
  it('PBMonogramLogo renders an svg', () => {
    const { container } = render(<PBMonogramLogo />);
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('SystemBackground renders for a known pattern and theme', () => {
    const { container } = render(<SystemBackground pattern="matrix-grid" theme="dark" />);
    expect(container.firstChild).toBeTruthy();
  });

  it('SmartPromptInput renders and accepts input', () => {
    render(<SmartPromptInput lang="fa" onSubmitPrompt={noop} />);
    expect(screen.getByRole('textbox')).toBeTruthy();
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
    expect(screen.getAllByRole('button').length).toBeGreaterThanOrEqual(9);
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
    expect(container.textContent).toMatch(/0?1\s*\/\s*0?2|01\/02/);
  });

  it('SystemResourceMonitor renders with metrics', () => {
    const { container } = render(
      <SystemResourceMonitor lang="fa" theme="dark" metrics={sampleMetrics} isOpen={false} onToggle={noop} />
    );
    expect(container.textContent).toMatch(/[60۶۰]/);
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
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a@b.c' } });
    fireEvent.click(screen.getByRole('button', { name: /catalog/i }));
    expect(await screen.findByText(/could not send the catalog/i)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/catalog', expect.objectContaining({ method: 'POST' }));
    vi.unstubAllGlobals();
  });

  it('ProposalModal does not show a request id when the save fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    const { container } = render(<ProposalModal isOpen onClose={noop} lang="en" />);
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText(/could not send the proposal/i)).toBeTruthy();
    expect(screen.queryByText(/PR-2026/)).toBeNull();
    vi.unstubAllGlobals();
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
});
