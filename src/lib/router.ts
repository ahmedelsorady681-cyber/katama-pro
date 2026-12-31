import { useEffect } from 'react';

export type Page =
  | 'home'
  | 'feed'
  | 'categories'
  | { category: string }
  | { store: string }
  | 'register'
  | 'login'
  | 'dashboard'
  | 'add-product'
  | 'admin'
  | 'custom-orders'
  | 'vip-request'
  | 'my-requests'
  | 'search';

const STRING_PAGES = [
  'home',
  'feed',
  'categories',
  'register',
  'login',
  'dashboard',
  'add-product',
  'admin',
  'custom-orders',
  'vip-request',
  'my-requests',
  'search',
] as const;

const VALID_ROLES = ['showroom', 'workshop', 'materials', 'craftsman'];

export function pageToHash(p: Page): string {
  if (typeof p === 'string') return `#/${p}`;
  if ('category' in p) return `#/category/${p.category}`;
  return `#/store/${p.store}`;
}

export function hashToPage(hash: string): Page {
  const raw = hash.replace(/^#\/?/, '');
  if (!raw) return 'home';
  const [kind, ...rest] = raw.split('/');
  if (kind === 'category' && rest[0] && VALID_ROLES.includes(rest[0])) {
    return { category: rest[0] };
  }
  if (kind === 'store' && rest[0]) return { store: rest[0] };
  if ((STRING_PAGES as readonly string[]).includes(kind)) return kind as Page;
  return 'home';
}

export function navigate(p: Page) {
  const target = pageToHash(p);
  // Setting the hash is the single source of truth: it fires 'hashchange'
  // exactly once and survives double-taps, because re-setting the same
  // hash is a no-op instead of a second render.
  if (window.location.hash === target) {
    window.scrollTo({ top: 0 });
    return;
  }
  window.location.hash = target;
}

export function useHashNav(onPage: (p: Page) => void) {
  useEffect(() => {
    const handler = () => {
      onPage(hashToPage(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    handler();
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, [onPage]);
}
