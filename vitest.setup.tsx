import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';

// Clean up DOM after each test
afterEach(() => {
  cleanup();
});

// Mock Next.js Image component for tests
vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) => {
    // Filter out Next.js-specific props that cause React warnings on <img>
    const {
      priority: _priority,
      fill: _fill,
      loader: _loader,
      quality: _quality,
      placeholder: _placeholder,
      blurDataURL: _blurDataURL,
      unoptimized: _unoptimized,
      ...imgProps
    } = props;
    // biome-ignore lint/performance/noImgElement: Intentional mock for Next.js Image
    return <img {...imgProps} />;
  },
}));

// Mock Next.js router
vi.mock('next/navigation', () => ({
  usePathname() {
    return '/';
  },
  useSelectedLayoutSegment() {
    return null;
  },
}));

// Global test configuration
global.ResizeObserver = class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

// jsdom has no showModal() or close(). Open and close by the attribute, and
// fire `close` as a browser does whenever a dialog closes.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function close() {
  if (!this.hasAttribute('open')) return;
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

// Mock window.scrollTo for jsdom
Object.defineProperty(window, 'scrollTo', {
  value: vi.fn(),
  writable: true,
});

function createStorageMock(): Storage {
  const store = new Map<string, string>();

  return {
    clear: vi.fn(() => {
      store.clear();
    }),
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    key: vi.fn((index: number) => Array.from(store.keys())[index] ?? null),
    removeItem: vi.fn((key: string) => {
      store.delete(key);
    }),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, value);
    }),
    get length() {
      return store.size;
    },
  };
}

// Newer Node runtimes expose their own localStorage implementation, which can
// leak into jsdom tests and miss the browser Storage methods we expect.
const localStorageMock = createStorageMock();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: localStorageMock,
});
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: localStorageMock,
});
