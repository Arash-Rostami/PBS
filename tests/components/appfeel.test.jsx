import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { IconTabs } from '../../src/components/IconTabs';
import { Toaster } from '../../src/components/Toaster';
import { useInstall } from '../../src/hooks/useInstall';
import { notify } from '../../src/lib/toast';

const TABS = [{ id: 'a', art: 'bot', label: 'One' }, { id: 'b', art: 'bot', label: 'Two' }];

const Tabs = () => {
  const [active, setActive] = useState('a');
  return <div>
      <IconTabs tabs={TABS} active={active} onChange={setActive} />
      <p>panel {active}</p>
    </div>;
};

const swipe = (el, dx, dy = 0) => {
  fireEvent.touchStart(el, { touches: [{ clientX: 200, clientY: 200 }] });
  fireEvent.touchEnd(el, { changedTouches: [{ clientX: 200 + dx, clientY: 200 + dy }] });
};

const InstallProbe = () => {
  const install = useInstall();
  return install ? <button type="button" onClick={install}>install</button> : null;
};

describe('tab swipe and highlight', () => {
  it('changes tab on a sideways swipe only', () => {
    render(<Tabs />);
    const panel = screen.getByText(/panel/);
    swipe(panel, -20);
    swipe(panel, -100, 90);
    expect(panel.textContent).toBe('panel a');
    swipe(panel, -100);
    expect(panel.textContent).toBe('panel b');
    swipe(panel, 100);
    expect(panel.textContent).toBe('panel a');
  });

  it('marks the chosen tab for the sliding highlight', () => {
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(80);
    render(<Tabs />);
    const [one, two] = screen.getAllByRole('button');
    expect(one.hasAttribute('data-glide-active')).toBe(true);
    fireEvent.click(two);
    expect(two.hasAttribute('data-glide-active')).toBe(true);
    expect(one.hasAttribute('data-glide-active')).toBe(false);
    width.mockRestore();
  });
});

describe('toast', () => {
  it('shows the message and then clears it', () => {
    vi.useFakeTimers();
    render(<Toaster />);
    act(() => notify('Saved'));
    expect(screen.getByText('Saved')).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText('Saved')).toBeNull();
    vi.useRealTimers();
  });
});

describe('install button', () => {
  it('appears only when the browser offers installing, and asks once', () => {
    render(<InstallProbe />);
    expect(screen.queryByRole('button')).toBeNull();
    const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: vi.fn() });
    act(() => { window.dispatchEvent(offer); });
    fireEvent.click(screen.getByRole('button'));
    expect(offer.prompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
