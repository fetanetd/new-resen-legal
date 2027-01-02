import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { BlogPost, TeamMember } from '../types';
import { useFirestoreCollectionOnce } from '../hooks/useFirestoreData';
import { TEAM as MOCK_TEAM } from '../constants/mockData';
import {
  getTranslation,
  getPostSlug,
  getCategoryTranslation,
  findTeamMember,
  isPostPublished,
  formatDateNumeric,
} from '../lib/utils';
import { isTrPath, localizedPath } from '../lib/localeRoutes';

const SWIPE_THRESHOLD_PX = 45;

function getPostLangCode(post: BlogPost): 'tr' | 'en' {
  const lang = (post.language || '').trim().toLowerCase();
  if (lang === 'tr' || lang === 'turkish' || lang === 'türkçe' || lang === 'turkce') {
    return 'tr';
  }
  return 'en';
}

export default function BlogCarousel() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { data: firestoreTeam } = useFirestoreCollectionOnce<TeamMember>('team');
  const { data: firestoreBlog } = useFirestoreCollectionOnce<BlogPost>('blog');
  const { data: firestoreServices } = useFirestoreCollectionOnce<any>('services');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [hasInteracted, setHasInteracted] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const isTrRoute = isTrPath(location.pathname);
  const isTr = isTrRoute || (i18n.language || '').startsWith('tr');
  const targetLang: 'tr' | 'en' = isTrRoute ? 'tr' : 'en';

  useEffect(() => {
    setCurrentIndex(0);
    setHasInteracted(false);
  }, [targetLang]);

  const teamMembers = useMemo(() => {
    const merged = [...firestoreTeam];
    MOCK_TEAM.forEach(mockMember => {
      const idx = merged.findIndex(
        m => m.id === mockMember.id || m.name.toLowerCase() === mockMember.name.toLowerCase()
      );
      if (idx === -1) {
        merged.push(mockMember as any as TeamMember);
      } else if (mockMember.id === '1' || mockMember.name.toLowerCase().includes('fetanet')) {
        merged[idx] = {
          ...merged[idx],
          bio: mockMember.bio,
          role: mockMember.role || merged[idx].role,
        };
      }
    });
    if (!merged.find(m => m.id === 'resen-legal')) {
      merged.push({
        id: 'resen-legal',
        name: 'Resen Legal',
        role: { en: 'Law Firm', tr: 'Hukuk Bürosu' },
        image: '',
        bio: { en: 'Resen Legal & Consultancy', tr: 'Resen Hukuk & Danışmanlık' },
      } as any as TeamMember);
    }
    return merged;
  }, [firestoreTeam]);

  const posts = useMemo(() => {
    const published = firestoreBlog.filter(post => isPostPublished(post));
    const languageMatched = published.filter(post => getPostLangCode(post) === targetLang);
    const pool = languageMatched.length > 0 ? languageMatched : published;
    return [...pool]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [firestoreBlog, targetLang]);

  const nextSlide = () => {
    if (posts.length <= 1) return;
    setHasInteracted(true);
    setSlideDirection(1);
    setCurrentIndex(prev => (prev + 1 >= posts.length ? 0 : prev + 1));
  };

  const prevSlide = () => {
    if (posts.length <= 1) return;
    setHasInteracted(true);
    setSlideDirection(-1);
    setCurrentIndex(prev => (prev - 1 < 0 ? posts.length - 1 : prev - 1));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    didSwipeRef.current = false;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length === 0) return;

    const deltaX = e.changedTouches[0].clientX - start.x;
    const deltaY = e.changedTouches[0].clientY - start.y;

    // Ignore vertical scrolls or micro-movements below threshold
    if (Math.abs(deltaY) > Math.abs(deltaX) || Math.abs(deltaX) < SWIPE_THRESHOLD_PX) {
      return;
    }

    didSwipeRef.current = true;
    if (deltaX < 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  };

  if (posts.length === 0) return null;

  const isRtl = i18n.dir() === 'rtl';
  const enterX = (isRtl ? -1 : 1) * slideDirection * 24;
  const visibleCount = Math.min(posts.length, 3);

  return (
    <section id="blog-preview" className="py-16 md:py-24 bg-bg-deep overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-3 text-[#8a6f30]"
            >
              <div className="w-12 h-[1px] bg-brand-gold" />
              <span className="text-xs uppercase tracking-[0.3em] font-bold">{t('nav.blog')}</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-serif text-brand-navy leading-tight">
              {isTr ? (
                <>
                  Güncel <span className="text-[#8a6f30] italic">Yayınlar</span>
                </>
              ) : (
                <>
                  Latest <span className="text-[#8a6f30] italic">Insights</span>
                </>
              )}
            </h2>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <Link
              to={localizedPath('/blog/', i18n.language)}
              className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-[#8a6f30] hover:text-brand-navy transition-colors whitespace-nowrap"
            >
              <span>{isTr ? 'TÜM MAKALELER' : 'EXPLORE ALL POSTS'}</span>
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </Link>

            <div className="flex items-center gap-2 rtl:flex-row-reverse shrink-0">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="p-2 border border-brand-navy/15 hover:border-[#8a6f30] hover:text-[#8a6f30] transition-colors text-brand-navy/75 rtl:rotate-180 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="p-2 border border-brand-navy/15 hover:border-[#8a6f30] hover:text-[#8a6f30] transition-colors text-brand-navy/75 rtl:rotate-180 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          className="relative h-auto min-h-[340px] touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <motion.div
            key={`${targetLang}-${currentIndex}`}
            initial={hasInteracted ? { opacity: 0.35, x: enterX } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 h-full"
          >
            {Array.from({ length: visibleCount }).map((_, offset) => {
              const idx = (currentIndex + offset) % posts.length;
              const post = posts[idx];
              if (!post) return null;

              const visibilityClass =
                offset === 0 ? 'flex' : offset === 1 ? 'hidden md:flex' : 'hidden lg:flex';

              return (
                <Link
                  key={`${post.id}-${offset}`}
                  to={`/blog/${getPostSlug(post)}/`}
                  onClick={e => {
                    if (didSwipeRef.current) {
                      e.preventDefault();
                      didSwipeRef.current = false;
                    }
                  }}
                  className={`${visibilityClass} group flex-col h-full bg-white border border-brand-navy/10 hover:border-[#8a6f30]/50 p-6 hover:shadow-xl hover:shadow-brand-navy/5 transition-all duration-300 rounded-sm overflow-hidden cursor-pointer`}
                >
                  {/* Fixed min-height metadata slot so titles & excerpts align horizontally */}
                  <div className="min-h-[44px] flex flex-col justify-start mb-3">
                    <span className="text-[10px] uppercase tracking-wider font-semibold leading-snug text-[#8a6f30]">
                      {getCategoryTranslation(post.category, i18n.language, firestoreServices)}
                    </span>
                    <time dateTime={post.date} className="text-xs text-slate-500 mt-1">
                      {formatDateNumeric(post.date)}
                    </time>
                  </div>

                  <h3 className="text-xl font-serif font-medium text-brand-navy mb-3 group-hover:text-[#8a6f30] transition-colors leading-snug line-clamp-3 min-h-[4.5rem]">
                    {getTranslation(post.title, i18n.language, post.language)}
                  </h3>

                  <p className="text-sm text-brand-navy/75 font-light leading-relaxed line-clamp-3 overflow-hidden flex-grow text-left rtl:text-right">
                    {getTranslation(post.excerpt, i18n.language, post.language)}
                  </p>

                  <div className="mt-5 pt-4 border-t border-brand-navy/10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-semibold text-brand-navy group-hover:text-[#8a6f30] transition-colors whitespace-nowrap shrink-0">
                      <span>{t('common.readArticle')}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#8a6f30] shrink-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform"
                        aria-hidden="true"
                      />
                    </span>
                    {post.authorId && (
                      <span className="truncate text-right text-xs text-slate-500 min-w-0">
                        {findTeamMember(post.authorId, teamMembers)?.name || 'Resen Legal'}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
