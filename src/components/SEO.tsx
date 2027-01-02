import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { getSocialThumbnailUrl } from '../lib/utils';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  article?: boolean;
  publishedTime?: string;
  author?: string;
  section?: string;
  canonical?: string;
  structuredData?: any;
  isBlogDetail?: boolean;
  lang?: string;
  disableSuffix?: boolean;
  noIndex?: boolean;
  alternateLinks?: Array<{ hrefLang: string; href: string }>;
}

function formatBlogMetaTitle(
  rawTitle: string | undefined,
  disableSuffix: boolean | undefined,
  fallbackSiteName: string
): string {
  const trimmed = (rawTitle || '').trim();
  if (!trimmed) return fallbackSiteName;
  if (disableSuffix || /resen\s+legal/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 51) {
    return `${trimmed} | Resen Legal`;
  }
  return trimmed;
}

function clampMetaDescription(desc: string, maxLen = 158): string {
  const normalized = (desc || '').replace(/\s+/g, ' ').trim();
  if (!normalized || normalized.length <= maxLen) {
    return normalized;
  }

  // Prefer ending cleanly at a sentence boundary between 115 and maxLen chars
  const windowText = normalized.slice(0, maxLen);
  let bestSentenceEnd = -1;
  for (let i = windowText.length - 1; i >= 114; i--) {
    const ch = windowText[i];
    if (ch === '.' || ch === '!' || ch === '?') {
      const nextChar = normalized[i + 1];
      if (!nextChar || /\s/.test(nextChar)) {
        bestSentenceEnd = i + 1;
        break;
      }
    }
  }
  if (bestSentenceEnd >= 115) {
    return normalized.slice(0, bestSentenceEnd).trim();
  }

  // Otherwise trim at the last word boundary before maxLen - 1, strip trailing punctuation, and append ellipsis
  const slice = normalized.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = (lastSpace > 0 ? slice.slice(0, lastSpace) : slice)
    .replace(/[\s,;:–—-]+$/g, '')
    .trim();
  return `${trimmed}…`;
}

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image,
  article,
  publishedTime,
  author,
  section,
  canonical,
  structuredData,
  isBlogDetail,
  lang,
  disableSuffix,
  noIndex,
  alternateLinks
}) => {
  const { i18n } = useTranslation();
  const [dynamicSettings, setDynamicSettings] = useState<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.pathname.startsWith('/resen-gate')) {
      return;
    }
    const fetchSettings = async () => {
      try {
        const [{ doc, getDoc }, { db }] = await Promise.all([
          import('firebase/firestore'),
          import('../lib/firebase'),
        ]);
        const snap = await getDoc(doc(db, 'settings', 'global'));
        if (snap.exists()) {
          setDynamicSettings(snap.data().seo);
        }
      } catch (err) {
        // Silent fail
      }
    };
    fetchSettings();
  }, []);

  const siteName = dynamicSettings?.title || 'Resen Legal & Consultancy';
  const fullTitle = isBlogDetail
    ? formatBlogMetaTitle(title, disableSuffix, siteName)
    : disableSuffix
      ? (title || siteName)
      : (title ? `${title} | ${siteName}` : siteName);
  const defaultDescription = dynamicSettings?.description || 'Expert legal consultancy specializing in Immigration Law, Corporate Law, and GDPR. Resen Legal & Consultancy provides professional advice for international and local legal matters.';
  const rawDescription = description || defaultDescription;
  const metaDescription = isBlogDetail ? clampMetaDescription(rawDescription, 158) : rawDescription;
  const baseUrl = 'https://resenlegal.com';
  const pageUrl = canonical ? `${baseUrl}${canonical}` : baseUrl;
  const metaImage = image || 'https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png';
  const socialThumbnailImage = getSocialThumbnailUrl(metaImage);
  const defaultKeywords = dynamicSettings?.keywords || 'legal consultancy, immigration lawyer, corporate law Turkey, GDPR compliance, Resen Legal';
  const metaKeywords = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;

  const resolvedLang = lang
    ? (lang.startsWith('tr') ? 'tr' : 'en')
    : (i18n.language?.startsWith('tr') ? 'tr' : 'en');

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <link rel="canonical" href={pageUrl} />
      {alternateLinks && alternateLinks.length > 0 && alternateLinks.map((alt) => (
        <link key={alt.hrefLang} rel="alternate" hrefLang={alt.hrefLang} href={alt.href} />
      ))}
      <html lang={resolvedLang} />

      {/* Open Graph / Facebook / WhatsApp */}
      <meta property="og:type" content={article ? 'article' : 'website'} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={socialThumbnailImage} />
      <meta property="og:image:width" content="256" />
      <meta property="og:image:height" content="256" />
      <meta property="og:image:type" content={socialThumbnailImage.includes('.png') ? 'image/png' : 'image/jpeg'} />
      <meta property="og:image:alt" content={title || siteName} />
      <meta property="og:locale" content={resolvedLang === 'tr' ? 'tr_TR' : 'en_US'} />
      <meta property="og:site_name" content={siteName} />

      {article && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {article && author && (
        <meta property="article:author" content={author} />
      )}
      {article && section && (
        <meta property="article:section" content={section} />
      )}

      {/* Twitter */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:url" content={pageUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={socialThumbnailImage} />

      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
