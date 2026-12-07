import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LoadingScreen, allSettledWithProgress } from '../src/components/LoadingScreen';
import { resolveApiBaseUrl } from '../src/services/api';

describe('LoadingScreen', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
  });

  it('renders a brand-blue fullscreen overlay with centered /favicon.ico and ease-in-out CSS transition when loading', () => {
    render(<LoadingScreen isLoading={true} />);

    const overlay = screen.getByTestId('loading-screen');
    expect(overlay).toHaveClass('bg-brand');
    expect(overlay).toHaveClass('transition-opacity');
    expect(overlay).toHaveClass('ease-in-out');
    expect(overlay).toHaveClass('opacity-100');
    expect(overlay).toHaveAttribute('aria-hidden', 'false');
    expect(overlay).toHaveAttribute('role', 'status');

    const img = overlay.querySelector('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/favicon.ico');
    expect(img).toHaveClass('ease-in-out');
  });

  it('transitions to opacity-0 pointer-events-none and aria-hidden="true" when loading finishes', () => {
    const { rerender } = render(<LoadingScreen isLoading={true} />);
    const overlay = screen.getByTestId('loading-screen');
    expect(overlay).toHaveClass('opacity-100');

    rerender(<LoadingScreen isLoading={false} />);
    expect(overlay).toHaveClass('opacity-0');
    expect(overlay).toHaveClass('pointer-events-none');
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
  });

  it('unmounts the fixed brand-blue overlay after fade-out completes and syncs light theme-color', () => {
    vi.useFakeTimers();
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', '#f8f8fa');
    document.head.appendChild(meta);

    const { rerender } = render(<LoadingScreen isLoading={true} />);
    const overlay = screen.getByTestId('loading-screen');

    rerender(<LoadingScreen isLoading={false} />);
    expect(screen.getByTestId('loading-screen')).toBeInTheDocument();

    fireEvent.transitionEnd(overlay);
    expect(screen.queryByTestId('loading-screen')).not.toBeInTheDocument();
    expect(meta.getAttribute('content')).toBe('#f8f8fa');

    // Also unmounts via fallback timer when transitionEnd is skipped (e.g. reduced motion)
    rerender(<LoadingScreen isLoading={true} />);
    expect(screen.getByTestId('loading-screen')).toBeInTheDocument();

    rerender(<LoadingScreen isLoading={false} />);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByTestId('loading-screen')).not.toBeInTheDocument();
  });

  it('does not mount the overlay when rendered initially with isLoading={false}', () => {
    render(<LoadingScreen isLoading={false} />);
    expect(screen.queryByTestId('loading-screen')).not.toBeInTheDocument();
  });

  it('renders a native progress bar starting at 0% and trickles below 100% while loading', () => {
    vi.useFakeTimers();
    render(<LoadingScreen isLoading={true} label="Loading portfolio..." />);

    const progressBar = screen.getByTestId('loading-progress-bar');
    const percentageText = screen.getByTestId('loading-progress-percentage');

    expect(progressBar.tagName).toBe('PROGRESS');
    expect(screen.getByRole('progressbar', { name: 'Loading portfolio...' })).toBe(progressBar);
    expect(progressBar).toHaveAttribute('max', '100');
    expect(progressBar).toHaveAttribute('aria-label', 'Loading portfolio...');
    expect(progressBar).toHaveAttribute('value', '0');
    expect(percentageText).toHaveTextContent('0%');

    act(() => {
      vi.advanceTimersByTime(1600);
    });

    const midValue = Number(progressBar.getAttribute('value'));
    expect(midValue).toBeGreaterThan(20);
    expect(midValue).toBeLessThanOrEqual(92);
    expect(percentageText).toHaveTextContent(`${midValue}%`);

    // Remains capped below 100% even on long waits while still loading
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    const cappedValue = Number(progressBar.getAttribute('value'));
    expect(cappedValue).toBeLessThanOrEqual(92);
  });

  it('reflects clamped progress prop updates, snaps to 100% on completion, and resets on reload', () => {
    vi.useFakeTimers();
    const { rerender } = render(<LoadingScreen isLoading={true} progress={-15} />);

    const progressBar = screen.getByTestId('loading-progress-bar');
    const percentageText = screen.getByTestId('loading-progress-percentage');
    expect(progressBar).toHaveAttribute('value', '0');
    expect(percentageText).toHaveTextContent('0%');

    rerender(<LoadingScreen isLoading={true} progress={50} />);
    expect(progressBar).toHaveAttribute('value', '50');
    expect(percentageText).toHaveTextContent('50%');

    rerender(<LoadingScreen isLoading={false} progress={50} />);
    expect(progressBar).toHaveAttribute('value', '100');
    expect(percentageText).toHaveTextContent('100%');

    // Re-entering loading state resets progress back to the new target (or 0)
    rerender(<LoadingScreen isLoading={true} progress={0} />);
    expect(screen.getByTestId('loading-progress-bar')).toHaveAttribute('value', '0');
    expect(screen.getByTestId('loading-progress-percentage')).toHaveTextContent('0%');

    rerender(<LoadingScreen isLoading={true} progress={180} />);
    expect(screen.getByTestId('loading-progress-bar')).toHaveAttribute('value', '100');
    expect(screen.getByTestId('loading-progress-percentage')).toHaveTextContent('100%');
  });

  it('allSettledWithProgress reports milestone percentages even when a request rejects', async () => {
    let resolveFirst!: (val: string) => void;
    let rejectSecond!: (err: Error) => void;
    const p1 = new Promise<string>((resolve) => {
      resolveFirst = resolve;
    });
    const p2 = new Promise<string>((_, reject) => {
      rejectSecond = reject;
    });

    const milestones: number[] = [];
    const settledPromise = allSettledWithProgress([p1, p2] as const, (pct) => {
      milestones.push(pct);
    });

    resolveFirst('ok');
    await Promise.resolve();
    await Promise.resolve();
    expect(milestones).toEqual([50]);

    rejectSecond(new Error('network error'));
    const results = await settledPromise;
    expect(milestones).toEqual([50, 100]);
    expect(results[0].status).toBe('fulfilled');
    expect(results[1].status).toBe('rejected');
  });
});

describe('resolveApiBaseUrl', () => {
  it('forces relative /api in production builds even when VITE_APP_ENV=development and localhost dev URL exist', () => {
    expect(
      resolveApiBaseUrl({
        isProd: true,
        viteAppEnv: 'development',
        viteApiUrlDev: 'http://localhost:5001/api',
        hostname: 'my-portfolio.vercel.app',
      })
    ).toBe('/api');
  });

  it('ignores placeholder vercel URLs and resolves to /api', () => {
    expect(
      resolveApiBaseUrl({
        isProd: true,
        viteAppEnv: 'production',
        viteApiUrl: 'https://your-portfolio.vercel.app/api',
        viteApiUrlProd: 'https://your-portfolio.vercel.app/api',
        hostname: 'my-portfolio.vercel.app',
      })
    ).toBe('/api');
  });

  it('ignores localhost API URLs when accessed from non-localhost hostnames such as iPhone LAN preview', () => {
    expect(
      resolveApiBaseUrl({
        isProd: false,
        viteAppEnv: 'development',
        viteApiUrlDev: 'http://localhost:5001/api',
        hostname: '192.168.100.42',
      })
    ).toBe('/api');

    expect(
      resolveApiBaseUrl({
        isProd: false,
        viteAppEnv: 'development',
        viteApiUrlDev: 'http://localhost:5001/api',
        hostname: 'localhost',
      })
    ).toBe('http://localhost:5001/api');
  });
});

