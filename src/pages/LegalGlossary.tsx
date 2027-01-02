import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, X, ArrowUpRight, RotateCcw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import rawGlossaryData from '../data/legalGlossary.json';
import { isTrPath, localizedPath, buildBilingualAlternateLinks } from '../lib/localeRoutes';

interface GlossaryEntry {
  tr: string;
  en: string;
}

interface IndexedGlossaryEntry extends GlossaryEntry {
  id: number;
  trNorm: string;
  enNorm: string;
  letterKey: string;
}

interface FeaturedTerm {
  tr: string;
  en: string;
  query: string;
  servicePath: string;
  serviceLabelEn: string;
  serviceLabelTr: string;
}

const OFFICIAL_OG_IMAGE =
  'https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png';

const PAGE_SIZE = 50;

const ALPHABET_FILTERS = [
  'ALL',
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'H',
  'I', 'İ', 'J', 'K', 'L', 'M', 'N', 'O', 'Ö',
  'P', 'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z',
  '0-9',
] as const;

const FEATURED_TERMS: FeaturedTerm[] = [
  {
    tr: 'İzale-i Şuyu',
    en: 'Dissolution of Joint Ownership (Partition Lawsuit)',
    query: 'İzale-i Şuyu',
    servicePath: '/service/real-estate-property-law/',
    serviceLabelEn: 'Real Estate & Property Law',
    serviceLabelTr: 'Gayrimenkul ve Mülkiyet Hukuku',
  },
  {
    tr: 'Tahdit Kodu',
    en: 'Restriction Code',
    query: 'Tahdit Kodu',
    servicePath: '/service/citizenship-immigration-law/',
    serviceLabelEn: 'Citizenship & Immigration Law',
    serviceLabelTr: 'Vatandaşlık ve Yabancılar Hukuku',
  },
  {
    tr: 'Mavi Kart',
    en: 'Blue Card (Law No. 5901)',
    query: 'Mavi Kart',
    servicePath: '/service/citizenship-immigration-law/',
    serviceLabelEn: 'Citizenship & Immigration Law',
    serviceLabelTr: 'Vatandaşlık ve Yabancılar Hukuku',
  },
  {
    tr: 'Veraset İlamı',
    en: 'Certificate of Inheritance',
    query: 'veraset',
    servicePath: '/service/inheritance-private-client/',
    serviceLabelEn: 'Inheritance & Private Client',
    serviceLabelTr: 'Miras ve Özel Müvekkil Hukuku',
  },
  {
    tr: 'Tapu İncelemesi',
    en: 'Title Deed Due Diligence',
    query: 'Tapu İncelemesi',
    servicePath: '/service/real-estate-property-law/',
    serviceLabelEn: 'Real Estate & Property Law',
    serviceLabelTr: 'Gayrimenkul ve Mülkiyet Hukuku',
  },
  {
    tr: 'KVKK',
    en: 'Turkish Personal Data Protection Law (KVKK)',
    query: 'KVKK',
    servicePath: '/service/data-protection-law/',
    serviceLabelEn: 'Data Protection & KVKK',
    serviceLabelTr: 'Kişisel Verilerin Korunması (KVKK)',
  },
];

/**
 * Normalizes Turkish and English text for tolerant, case-insensitive matching.
 * Handles Turkish dotted/dotless I/İ/ı/i as well as Ş, Ğ, Ü, Ö, Ç, Â, Î, Û.
 */
function normalizeForSearch(value: string): string {
  if (!value) return '';
  return value
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();
}

function getLetterKey(trTerm: string): string {
  const trimmed = (trTerm || '').trim().replace(/^\(+/, '').trim();
  if (!trimmed) return '0-9';
  const firstChar = trimmed.charAt(0).toLocaleUpperCase('tr-TR');
  if (firstChar === 'Â') return 'A';
  if (firstChar === 'Î') return 'İ';
  if (firstChar === 'Û') return 'U';
  if (/^[0-9]/.test(firstChar)) return '0-9';
  if ((ALPHABET_FILTERS as readonly string[]).includes(firstChar)) {
    return firstChar;
  }
  return '0-9';
}

const INDEXED_GLOSSARY: IndexedGlossaryEntry[] = (rawGlossaryData as GlossaryEntry[]).map(
  (entry, idx) => ({
    id: idx,
    tr: entry.tr,
    en: entry.en,
    trNorm: normalizeForSearch(entry.tr),
    enNorm: normalizeForSearch(entry.en),
    letterKey: getLetterKey(entry.tr),
  })
);

const HAS_NUMERIC_ENTRIES = INDEXED_GLOSSARY.some((entry) => entry.letterKey === '0-9');
const VISIBLE_ALPHABET_FILTERS = ALPHABET_FILTERS.filter(
  (letter) => letter !== '0-9' || HAS_NUMERIC_ENTRIES
);

export default function LegalGlossary() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const isTrRoute = isTrPath(location.pathname);
  const routeLang: 'tr' | 'en' = isTrRoute ? 'tr' : 'en';
  const isTr = isTrRoute || (i18n.language || 'en').startsWith('tr');
  const canonicalPath = localizedPath('/glossary/', routeLang);
  const canonicalUrl = `https://resenlegal.com${canonicalPath}`;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const normalizedQuery = useMemo(() => normalizeForSearch(searchQuery), [searchQuery]);

  const filteredEntries = useMemo(() => {
    return INDEXED_GLOSSARY.filter((entry) => {
      if (activeLetter !== 'ALL' && entry.letterKey !== activeLetter) {
        return false;
      }
      if (!normalizedQuery) return true;
      return entry.trNorm.includes(normalizedQuery) || entry.enNorm.includes(normalizedQuery);
    });
  }, [activeLetter, normalizedQuery]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  const hasActiveFilters = activeLetter !== 'ALL' || searchQuery.trim().length > 0;
  const remainingCount = Math.max(0, filteredEntries.length - visibleEntries.length);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleLetterSelect = (letter: string) => {
    setActiveLetter(letter);
    setVisibleCount(PAGE_SIZE);
  };

  const handleQuickFilter = (queryTerm: string) => {
    setActiveLetter('ALL');
    setSearchQuery(queryTerm);
    setVisibleCount(PAGE_SIZE);
    const listEl = document.getElementById('glossary-directory');
    if (listEl) {
      listEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveLetter('ALL');
    setVisibleCount(PAGE_SIZE);
  };

  const formattedTotal = INDEXED_GLOSSARY.length.toLocaleString(isTr ? 'tr-TR' : 'en-US');
  const formattedFiltered = filteredEntries.length.toLocaleString(isTr ? 'tr-TR' : 'en-US');
  const formattedVisible = visibleEntries.length.toLocaleString(isTr ? 'tr-TR' : 'en-US');

  const glossaryStructuredData = useMemo(() => {
    const coreDefinedTerms = FEATURED_TERMS.map((item) => ({
      '@type': 'DefinedTerm',
      name: item.tr,
      alternateName: item.en,
      description: `${item.tr}: ${item.en}`,
      inDefinedTermSet: canonicalUrl,
    }));

    const additionalDefinedTerms = INDEXED_GLOSSARY.slice(5, 30).map((item) => ({
      '@type': 'DefinedTerm',
      name: item.tr,
      alternateName: item.en,
      inDefinedTermSet: canonicalUrl,
    }));

    return {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: isTrRoute
        ? 'Türkçe–İngilizce Hukuk Sözlüğü | Resen Hukuk & Danışmanlık'
        : 'Turkish–English Legal Glossary | Resen Legal & Consultancy',
      description: isTrRoute
        ? `Türk hukuk terminolojisinde yer alan ${formattedTotal} terimin Türkçe ve İngilizce karşılıklarını içeren hukuk sözlüğü.`
        : `Reference Turkish to English legal glossary featuring ${formattedTotal} official legal terms across Turkish civil, commercial, real estate, inheritance, immigration, and data protection law.`,
      url: canonicalUrl,
      inLanguage: ['tr', 'en'],
      publisher: {
        '@type': 'Organization',
        name: 'Resen Legal & Consultancy',
        url: 'https://resenlegal.com/',
      },
      hasDefinedTerm: [...coreDefinedTerms, ...additionalDefinedTerms],
    };
  }, [isTrRoute, formattedTotal, canonicalUrl]);

  return (
    <div className="min-h-screen bg-[#fdfcfb] text-[#1B2220] flex flex-col" lang={routeLang}>
      <SEO
        title={isTrRoute ? 'Türkçe–İngilizce Hukuk Sözlüğü' : 'Turkish–English Legal Glossary'}
        description={
          isTrRoute
            ? `Türk hukuk terminolojisindeki ${formattedTotal} terimin İngilizce karşılıklarını anında arayın. Gayrimenkul, vatandaşlık, miras, ticaret ve KVKK hukuku terimleri.`
            : `Search ${formattedTotal} Turkish to English legal terms covering citizenship, immigration, real estate, inheritance, corporate, and KVKK data protection terminology in Türkiye.`
        }
        keywords={
          isTrRoute
            ? 'Türkçe İngilizce hukuk sözlüğü, hukuk terimleri sözlüğü, İzale-i Şuyu İngilizce, Tahdit Kodu, Mavi Kart, Veraset İlamı, Tapu İncelemesi, KVKK'
            : 'Turkish English legal glossary, Turkish legal dictionary, İzale-i Şuyu English, Tahdit Kodu meaning, Mavi Kart Law 5901, Veraset İlamı English, Tapu İncelemesi, KVKK'
        }
        canonical={canonicalPath}
        alternateLinks={buildBilingualAlternateLinks('/glossary/')}
        image={OFFICIAL_OG_IMAGE}
        lang={routeLang}
        structuredData={glossaryStructuredData}
      />

      <Navbar />

      <main className="pt-24 flex-1">
        {/* Editorial Hero Header */}
        <section className="border-b border-[#e8e1d3] bg-[#faf8f4]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-12 sm:py-16">
            <div className="max-w-3xl">
              <p className="text-[11px] uppercase tracking-[0.22em] font-medium text-[#8a6f30] mb-3">
                {isTr ? 'RESEN HUKUK REFERANS KAYNAĞI' : 'RESEN LEGAL REFERENCE'}
              </p>
              <h1 className="text-3xl sm:text-5xl font-serif font-medium text-[#064e3b] leading-tight tracking-normal mb-5 [text-wrap:balance]">
                {isTr ? 'Türkçe–İngilizce Hukuk Sözlüğü' : 'Turkish–English Legal Glossary'}
              </h1>
              <p className="text-[15px] sm:text-[15.5px] font-normal text-[#1B2220]/85 leading-[1.75] max-w-2xl">
                {isTr
                  ? 'Resmi Türk hukuk terminolojisi temel alınarak derlenen bu sözlük, gayrimenkul, miras, yabancılar, ticaret ve veri koruma alanlarındaki hukuki kavramların Türkçe ve İngilizce karşılıklarını hızlıca incelemeniz için hazırlanmıştır. Yalnızca genel bilgilendirme amaçlıdır.'
                  : 'Compiled from official Turkish legal terminology, this bilingual reference helps international clients, translators, and practitioners look up Turkish and English equivalents across property, inheritance, immigration, corporate, and data protection law. Provided for general informational purposes only.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#1B2220]/65 font-normal tabular-nums">
                <span>
                  {isTr ? `${formattedTotal} hukuki terim` : `${formattedTotal} legal terms`}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isTr ? 'Türkçe ve İngilizce anlık arama' : 'Instant Turkish and English search'}</span>
                <span aria-hidden="true">·</span>
                <span>{isTr ? 'Genel bilgilendirme amaçlıdır' : 'General informational reference'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Featured 6 Core Terms Strip */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-12 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] font-medium text-[#8a6f30] mb-1">
                {isTr ? 'SIK ARANAN TEMEL KAVRAMLAR' : 'CORE CROSS-BORDER TERMS'}
              </p>
              <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#064e3b] leading-snug">
                {isTr ? 'Öne Çıkan 6 Hukuki Terim' : 'Featured 6 Core Terms'}
              </h2>
            </div>
            <p className="text-[13px] text-[#1B2220]/65 font-normal">
              {isTr
                ? 'Sözlükte filtreleyin veya ilgili çalışma alanına geçin.'
                : 'Filter in the glossary or open the related practice area.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURED_TERMS.map((item) => (
              <div
                key={item.tr}
                className="bg-white border border-[#e8e1d3] rounded-sm p-5 flex flex-col justify-between gap-4 hover:border-[#8a6f30]/60 transition-colors"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => handleQuickFilter(item.query)}
                    className="text-left group block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6f30]/60 rounded-sm"
                  >
                    <h3 className="text-[16px] font-serif font-medium text-[#064e3b] group-hover:text-[#8a6f30] transition-colors leading-snug">
                      {item.tr}
                    </h3>
                    <p className="text-[14px] font-normal text-[#1B2220]/85 leading-relaxed mt-1 break-words">
                      {item.en}
                    </p>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#f0eae0] flex items-center justify-between gap-3 text-[12px]">
                  <Link
                    to={localizedPath(item.servicePath, i18n.language)}
                    className="inline-flex items-center gap-1 font-medium text-[#8a6f30] hover:text-[#064e3b] transition-colors min-w-0"
                  >
                    <span className="truncate">
                      {isTr ? item.serviceLabelTr : item.serviceLabelEn}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleQuickFilter(item.query)}
                    className="text-[11px] uppercase tracking-[0.12em] font-medium text-[#1B2220]/60 hover:text-[#064e3b] transition-colors whitespace-nowrap shrink-0"
                  >
                    {isTr ? 'Filtrele' : 'Filter'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Search, A-Z Letter Filter & Glossary Directory */}
        <section
          id="glossary-directory"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-10 scroll-mt-24"
        >
          {/* Search & Alphabet Controls */}
          <div className="bg-white border border-[#e8e1d3] rounded-sm p-4 sm:p-6 mb-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-[#8a6f30] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="glossary-search-input" className="sr-only">
                  {isTr ? 'Türkçe veya İngilizce terim arayın' : 'Search Turkish or English legal terms'}
                </label>
                <input
                  id="glossary-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={
                    isTr
                      ? 'Türkçe veya İngilizce terim arayın (örn. İzale-i Şuyu, deed, citizenship, KVKK)...'
                      : 'Search Turkish or English terms (e.g. İzale-i Şuyu, deed, citizenship, KVKK)...'
                  }
                  className="w-full pl-10 pr-10 py-3 bg-[#fdfcfb] border border-[#ddd4c3] rounded-sm text-[15px] font-normal text-[#1B2220] placeholder:text-[#1B2220]/45 focus:outline-none focus:border-[#064e3b] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange('')}
                    aria-label={isTr ? 'Aramayı temizle' : 'Clear search'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#1B2220]/50 hover:text-[#064e3b] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-[13px] font-medium text-[#064e3b] bg-[#faf7f0] border border-[#d8ccb2] hover:border-[#064e3b] rounded-sm transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Sıfırla' : 'Reset'}</span>
                </button>
              )}
            </div>

            {/* Compact A-Z Turkish Letter Filter Bar */}
            <div
              role="group"
              aria-label={isTr ? 'Harfe göre filtrele' : 'Filter by starting letter'}
              className="flex flex-wrap gap-1.5"
            >
              {VISIBLE_ALPHABET_FILTERS.map((letter) => {
                const isActive = activeLetter === letter;
                const label = letter === 'ALL' ? (isTr ? 'Tümü' : 'All') : letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleLetterSelect(letter)}
                    aria-pressed={isActive}
                    className={`min-w-[34px] h-9 px-2.5 text-[13px] font-medium rounded-sm border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#064e3b] text-white border-[#064e3b]'
                        : 'bg-[#fdfcfb] text-[#1B2220]/80 border-[#e5ded0] hover:border-[#8a6f30] hover:text-[#064e3b]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Quiet Result Count */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f2ece1] text-[13px] text-[#1B2220]/70 tabular-nums">
              <span>
                {isTr
                  ? `${formattedFiltered} sonuçtan ${formattedVisible} terim gösteriliyor`
                  : `Showing ${formattedVisible} of ${formattedFiltered} matching terms`}
              </span>
              {activeLetter !== 'ALL' && (
                <span className="text-[#8a6f30] font-medium">
                  {isTr ? `Harf filtresi: ${activeLetter}` : `Letter filter: ${activeLetter}`}
                </span>
              )}
            </div>
          </div>

          {/* 2-Column Responsive Glossary Table / Stacked Rows on Mobile */}
          <div className="bg-white border border-[#e8e1d3] rounded-sm overflow-hidden">
            {/* Desktop/Tablet Column Header */}
            <div className="hidden sm:grid sm:grid-cols-2 gap-6 px-6 py-3.5 bg-[#faf8f4] border-b border-[#e8e1d3]">
              <div className="text-[12px] uppercase tracking-[0.16em] font-medium text-[#8a6f30]">
                Türkçe Terim
              </div>
              <div className="text-[12px] uppercase tracking-[0.16em] font-medium text-[#8a6f30]">
                English Legal Equivalent
              </div>
            </div>

            {visibleEntries.length === 0 ? (
              <div className="px-6 py-14 text-center space-y-3">
                <p className="text-[16px] font-serif font-medium text-[#064e3b]">
                  {isTr ? 'Eşleşen hukuki terim bulunamadı' : 'No matching legal terms found'}
                </p>
                <p className="text-[14px] font-normal text-[#1B2220]/70 max-w-md mx-auto leading-relaxed">
                  {isTr
                    ? `Farklı bir yazım deneyebilir veya aktif harf filtresini temizleyerek tüm ${formattedTotal} terim içinde arama yapabilirsiniz.`
                    : `Try a different keyword or clear the active letter filter to search across all ${formattedTotal} glossary entries.`}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 mt-2 px-4 py-2.5 text-[13px] font-medium text-[#064e3b] bg-[#faf7f0] border border-[#d8ccb2] hover:border-[#064e3b] rounded-sm transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isTr ? 'Tüm terimleri göster' : 'Show all terms'}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#efe9dd]">
                {visibleEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="px-4 sm:px-6 py-4 flex flex-col sm:grid sm:grid-cols-2 gap-1 sm:gap-6 even:bg-[#fdfcf9] hover:bg-[#faf7f0]/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="sm:hidden block text-[11px] uppercase tracking-[0.14em] text-[#8a6f30] font-medium mb-0.5">
                        Türkçe Terim
                      </span>
                      <span className="text-[15px] font-medium text-[#064e3b] leading-relaxed break-words">
                        {entry.tr}
                      </span>
                    </div>
                    <div className="min-w-0 mt-1.5 sm:mt-0">
                      <span className="sm:hidden block text-[11px] uppercase tracking-[0.14em] text-[#1B2220]/50 font-medium mb-0.5">
                        English Legal Equivalent
                      </span>
                      <span className="text-[14.5px] sm:text-[15px] font-normal text-[#1B2220] leading-relaxed break-words">
                        {entry.en}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination / Show More Control */}
          {remainingCount > 0 && (
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="w-full sm:w-auto px-6 py-3 bg-[#064e3b] hover:bg-[#053d2e] text-white text-[13px] uppercase tracking-[0.14em] font-medium rounded-sm transition-colors tabular-nums"
              >
                {isTr
                  ? `50 Terim Daha Göster (${remainingCount.toLocaleString('tr-TR')} kaldı)`
                  : `Show 50 More (${remainingCount.toLocaleString('en-US')} remaining)`}
              </button>
            </div>
          )}

          {/* Closing Informational Disclaimer & Contact Link */}
          <div className="mt-12 pt-8 border-t border-[#e8e1d3] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#8a6f30] mb-1.5">
                {isTr ? 'BİLGİLENDİRME NOTU' : 'INFORMATIONAL NOTICE'}
              </p>
              <p className="text-[14px] font-normal text-[#1B2220]/80 leading-[1.7]">
                {isTr
                  ? 'Bu sözlükte yer alan Türkçe ve İngilizce karşılıklar yalnızca genel bilgilendirme ve terminoloji rehberliği amacıyla sunulmaktadır; hukuki görüş veya danışmanlık niteliği taşımaz. Somut hukuki durumunuz hakkında değerlendirme almak için ekibimizle iletişime geçebilirsiniz.'
                  : 'The Turkish and English equivalents in this glossary are provided strictly for general informational and terminology reference purposes and do not constitute legal advice. For guidance tailored to your specific legal matter in Türkiye, please contact our team.'}
              </p>
            </div>

            <Link
              to={localizedPath('/contact/', i18n.language)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#faf7f0] border border-[#d8ccb2] hover:border-[#064e3b] text-[#064e3b] text-[12px] uppercase tracking-[0.16em] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
            >
              <span>{isTr ? 'İletişime Geçin' : 'Contact Us'}</span>
              <ArrowUpRight className="w-4 h-4 text-[#8a6f30]" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
