export interface AlternateHreflangLink {
  hrefLang: string;
  href: string;
}

export interface ActiveBlogLanguageTarget {
  linkedPostSlug: string;
  linkedPostLang: 'tr' | 'en';
}

const SITE_BASE_URL = 'https://resenlegal.com';

let activeBlogLanguageTarget: ActiveBlogLanguageTarget | null = null;

export function setActiveBlogLanguageTarget(target: ActiveBlogLanguageTarget | null) {
  activeBlogLanguageTarget = target;
}

export function getActiveBlogLanguageTarget(): ActiveBlogLanguageTarget | null {
  return activeBlogLanguageTarget;
}

export function isTrPath(pathname: string): boolean {
  const clean = pathname || '/';
  return clean === '/tr' || clean.startsWith('/tr/');
}

export function isAdminPath(pathname: string): boolean {
  const clean = pathname || '/';
  return clean === '/resen-gate' || clean.startsWith('/resen-gate/');
}

export function isBlogDetailPath(pathname: string): boolean {
  const clean = (pathname || '/').replace(/\/+$/, '');
  return /^\/blog\/[^/]+$/.test(clean);
}

/**
 * Strips a leading `/tr` prefix from a pathname and returns the normalized
 * English counterpart path with trailing slash (except root `/`).
 */
export function stripTrPrefix(pathname: string): string {
  const raw = pathname || '/';
  let withoutTr = raw;
  if (raw === '/tr' || raw === '/tr/') {
    return '/';
  }
  if (raw.startsWith('/tr/')) {
    withoutTr = raw.slice(3) || '/';
  }
  if (withoutTr === '/') return '/';
  return withoutTr.endsWith('/') ? withoutTr : `${withoutTr}/`;
}

/**
 * Returns the localized internal path for static and service pages.
 * Blog article URLs (`/blog/<slug>/`) and `/resen-gate` are ALWAYS kept untouched.
 */
export function localizedPath(basePath: string, lang?: string): string {
  const raw = basePath || '/';
  if (isAdminPath(raw) || isBlogDetailPath(raw)) {
    return raw;
  }

  const isTr = (lang || '').toLowerCase().startsWith('tr');
  const enBase = stripTrPrefix(raw);

  if (!isTr) {
    return enBase;
  }

  return enBase === '/' ? '/tr/' : `/tr${enBase}`;
}

/**
 * Given the current pathname and desired target language (`en` | `tr`),
 * returns the corresponding counterpart URL for static & service routes,
 * or `null` for routes that do not have a `/tr/` counterpart (e.g. `/blog/:slug/`, `/resen-gate/`).
 */
export function getAlternateRouteForLang(
  pathname: string,
  targetLang: 'en' | 'tr'
): string | null {
  if (isAdminPath(pathname) || isBlogDetailPath(pathname)) {
    return null;
  }

  const enPath = stripTrPrefix(pathname);
  const validStaticOrService =
    enPath === '/' ||
    enPath === '/about/' ||
    enPath === '/services/' ||
    enPath === '/team/' ||
    enPath === '/blog/' ||
    enPath === '/contact/' ||
    enPath === '/glossary/' ||
    /^\/service\/[^/]+\/$/.test(enPath);

  if (!validStaticOrService) {
    return null;
  }

  return localizedPath(enPath, targetLang);
}

/**
 * Builds reciprocal EN / TR / x-default hreflang tags for any static or service page.
 */
export function buildBilingualAlternateLinks(enPath: string): AlternateHreflangLink[] {
  const normalizedEn = stripTrPrefix(enPath);
  const enHref = `${SITE_BASE_URL}${normalizedEn}`;
  const trHref =
    normalizedEn === '/'
      ? `${SITE_BASE_URL}/tr/`
      : `${SITE_BASE_URL}/tr${normalizedEn}`;

  return [
    { hrefLang: 'en', href: enHref },
    { hrefLang: 'tr', href: trHref },
    { hrefLang: 'x-default', href: enHref },
  ];
}
