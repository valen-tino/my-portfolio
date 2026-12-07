import React, { useEffect, useRef, useState } from 'react';

export interface LoadingScreenProps {
  isLoading: boolean;
  label?: string;
  progress?: number;
}

const FADE_OUT_MS = 550;
const TRICKLE_CAP = 92;
const TRICKLE_INTERVAL_MS = 80;
const REDUCED_MOTION_TRICKLE_INTERVAL_MS = 250;

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * Runs promises concurrently via `Promise.allSettled` and invokes `onProgress`
 * with a rounded 0–100 percentage as each task settles.
 */
export function allSettledWithProgress<T extends readonly unknown[] | []>(
  tasks: T,
  onProgress: (percent: number) => void,
): Promise<{ -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>> }> {
  const total = tasks.length;
  if (total === 0) {
    onProgress(100);
    return Promise.allSettled(tasks) as Promise<{
      -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>>;
    }>;
  }

  let completed = 0;
  const tracked = (tasks as readonly unknown[]).map((task) =>
    Promise.resolve(task).finally(() => {
      completed += 1;
      onProgress(Math.round((completed / total) * 100));
    }),
  );

  return Promise.allSettled(tracked) as Promise<{
    -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>>;
  }>;
}

export function LoadingScreen({
  isLoading,
  label = 'Loading content...',
  progress,
}: LoadingScreenProps) {
  const [shouldRender, setShouldRender] = useState<boolean>(isLoading);
  const [displayProgress, setDisplayProgress] = useState<number>(() =>
    isLoading ? clampProgress(progress ?? 0) : 100,
  );
  const prevIsLoadingRef = useRef<boolean>(isLoading);
  const latestTargetRef = useRef<number>(clampProgress(progress ?? 0));
  latestTargetRef.current = progress !== undefined ? clampProgress(progress) : 0;

  useEffect(() => {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', '#f8f8fa');
    }

    const wasLoading = prevIsLoadingRef.current;
    prevIsLoadingRef.current = isLoading;

    if (isLoading) {
      setShouldRender(true);
      if (!wasLoading) {
        setDisplayProgress(latestTargetRef.current);
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const intervalMs = prefersReducedMotion
        ? REDUCED_MOTION_TRICKLE_INTERVAL_MS
        : TRICKLE_INTERVAL_MS;

      const ticker = window.setInterval(() => {
        setDisplayProgress((prev) => {
          const base = Math.max(prev, latestTargetRef.current);
          if (base >= TRICKLE_CAP) {
            return base;
          }
          const remaining = TRICKLE_CAP - base;
          const step = Math.max(0.6, remaining * 0.08);
          return Math.min(TRICKLE_CAP, base + step);
        });
      }, intervalMs);

      return () => window.clearInterval(ticker);
    }

    setDisplayProgress(100);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, FADE_OUT_MS);

    return () => window.clearTimeout(timer);
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading || progress === undefined) {
      return;
    }
    const target = clampProgress(progress);
    setDisplayProgress((prev) => Math.max(prev, target));
  }, [isLoading, progress]);

  if (!isLoading && !shouldRender) {
    return null;
  }

  const roundedProgress = Math.round(displayProgress);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      aria-hidden={!isLoading}
      data-testid="loading-screen"
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          setShouldRender(false);
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-brand transition-opacity duration-500 ease-in-out motion-reduce:duration-150 ${
        isLoading
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6">
        <img
          src="/favicon.ico"
          alt=""
          width={64}
          height={64}
          className={`size-16 object-contain transition-transform duration-500 ease-in-out motion-safe:animate-pulse ${
            isLoading ? 'scale-100' : 'scale-95'
          }`}
        />
        <div className="flex w-48 flex-col items-center gap-2 sm:w-56">
          <progress
            className="preloader-progress w-full"
            max={100}
            value={roundedProgress}
            aria-label={label}
            data-testid="loading-progress-bar"
          />
          <span
            className="text-xs font-semibold tracking-wide text-white tabular-nums"
            aria-hidden="true"
            data-testid="loading-progress-percentage"
          >
            {roundedProgress}%
          </span>
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default LoadingScreen;

