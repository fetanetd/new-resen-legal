import React, { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BlogPost, TeamMember } from '../types';
import { useFirestoreCollectionOnce } from '../hooks/useFirestoreData';
import { BLOG_POSTS as MOCK_BLOG, TEAM as MOCK_TEAM } from '../constants/mockData';
import { getTranslation, getPostSlug, getCategoryTranslation, findTeamMember, isPostPublished, formatDateNumeric } from '../lib/utils';
import { localizedPath } from '../lib/localeRoutes';

const SWIPE_THRESHOLD_PX = 45;

export default function BlogCarousel() {
  const { t, i18n } = useTranslation();
  const { data: firestoreTeam } = useFirestoreCollectionOnce<TeamMember>('team');
  const { data: firestoreBlog } = useFirestoreCollectionOnce<BlogPost>('blog');
  const { data: firestoreServices } = useFirestoreCollectionOnce<any>('services');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [hasInteracted, setHasInteracted] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const teamMembers = useMemo(() => {
    const merged = [...firestoreTeam];
    MOCK_TEAM.forEach(mockMember => {
      const idx = merged.findIndex(m => m.id === mockMember.id || m.name.toLowerCase() === mockMember.name.toLowerCase());
      if (idx === -1) {
        merged.push(mockMember as any as TeamMember);
      } else if (mockMember.id === '1' || mockMember.name.toLowerCase().includes('fetanet')) {
        merged[idx] = {
          ...merged[idx],
          bio: mockMember.bio,
          role: mockMember.role || merged[idx].role
        };
      }
    });
    if (!merged.find(m => m.id === 'resen-legal')) {
      merged.push({
        id: 'resen-legal',
        name: 'Resen Legal',
        role: { en: 'Law Firm', tr: 'Hukuk Bürosu' },
        image: '',
        bio: { en: 'Resen Legal & Consultancy', tr: 'Resen Hukuk & Danışmanlık' }
      } as any as TeamMember);
    }
    return merged;
  }, [firestoreTeam]);

  const posts = useMemo(() => {
    // Filter out draft and future scheduled publications
    const published = firestoreBlog.filter(post => isPostPublished(post));
    return [...published].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  }, [firestoreBlog]);

  const nextSlide = () => {
    setHasInteracted(true);
    setSlideDirection(1);
    setCurrentIndex((prev) => (prev + 1 >= posts.length ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setHasInteracted(true);
    setSlideDirection(-1);
    setCurrentIndex((prev) => (prev - 1 < 0 ? posts.length - 1 : prev - 1));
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

  return (
    <section id="blog-preview" className="py-24 bg-bg-deep overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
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
              Latest <span className="text-[#8a6f30] italic">Insights</span>
            </h2>
          </div>

          <Link 
            to={localizedPath('/blog/', i18n.language)}
            className="group flex items-center gap-3 text-[10px] uppercase tracking-widest font-bold text-[#8a6f30] hover:text-brand-navy transition-all"
          >
            Explore All Posts
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="relative">
          {/* Controls */}
          <div className="absolute -top-12 inset-inline-end-0 flex gap-2 rtl:flex-row-reverse">
            <button 
              onClick={prevSlide}
              aria-label="Previous slide"
              className="p-2 border border-brand-navy/15 hover:border-brand-gold hover:text-[#8a6f30] transition-all text-brand-navy/75 rtl:rotate-180"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={nextSlide}
              aria-label="Next slide"
              className="p-2 border border-brand-navy/15 hover:border-brand-gold hover:text-[#8a6f30] transition-all text-brand-navy/75 rtl:rotate-180"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative h-auto min-h-[450px] touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <motion.div
              key={currentIndex}
              initial={hasInteracted ? { opacity: 0.35, x: enterX } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 h-full"
            >
              {/* We show up to 3 unique posts */}
              {posts.length > 0 && Array.from({ length: Math.min(posts.length, 3) }).map((_, offset) => {
                const idx = (currentIndex + offset) % posts.length;
                const post = posts[idx];
                if (!post) return null;

                return (
                  <Link 
                    key={`${post.id}-${offset}`}
                    to={`/blog/${getPostSlug(post)}/`}
                    onClick={(e) => {
                      if (didSwipeRef.current) {
                        e.preventDefault();
                        didSwipeRef.current = false;
                      }
                    }}
                    className={`group flex flex-col h-full bg-white border border-brand-navy/5 p-8 hover:shadow-2xl hover:shadow-brand-navy/5 transition-all duration-500 overflow-hidden relative cursor-pointer ${
                      offset > 0 ? 'hidden md:flex' : ''
                    } ${offset > 1 ? 'hidden lg:flex' : ''}`}
                  >
                    {/* Floating Category Badge */}
                    <div className="absolute top-0 inset-inline-start-0 z-20">
                      <span className="bg-brand-gold text-white px-2.5 py-1.5 text-[7.5px] sm:text-[8px] leading-none uppercase tracking-[0.05em] font-black rounded-br-sm shadow-lg group-hover:bg-brand-navy transition-colors whitespace-nowrap">
                        {getCategoryTranslation(post.category, i18n.language, firestoreServices)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest font-bold text-brand-navy/75 mb-6">
                      <Calendar className="w-3 h-3 text-[#8a6f30]" />
                      {formatDateNumeric(post.date)}
                    </div>

                    <h3 className="text-xl font-serif text-brand-navy mb-4 group-hover:text-brand-gold transition-colors leading-relaxed line-clamp-2">
                      {getTranslation(post.title, i18n.language, post.language)}
                    </h3>

                    <p className="text-sm text-brand-navy/75 font-light leading-relaxed line-clamp-3 overflow-hidden mb-8 text-left rtl:text-right">
                      {getTranslation(post.excerpt, i18n.language, post.language)}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-brand-navy/5 gap-x-4">
                      <div className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-navy/5 group-hover:bg-brand-gold group-hover:text-white rounded-sm text-[10px] uppercase tracking-[0.14em] font-black text-brand-navy transition-all duration-300 whitespace-nowrap shrink-0">
                        {t('common.readArticle')}
                        <ArrowRight className="w-3 h-3 shrink-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                      </div>
                      {post.authorId && (
                        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-brand-navy/75 min-w-0">
                          <span className="shrink-0">{t('blogSection.by', 'By')}</span>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-brand-navy border-b border-transparent group-hover:border-brand-gold/30 transition-colors truncate">
                              {findTeamMember(post.authorId, teamMembers)?.name || 'Team Member'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
