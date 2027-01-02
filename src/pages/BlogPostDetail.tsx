import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { ArrowLeft, Calendar, User, Tag, Share2, Clock, ArrowRight, Facebook, Linkedin, X, Link as LinkIcon, Check, BookOpen, Layers, MapPin, ChevronDown, Type, Globe } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { isAdminEmail, hasAdminSessionHint, setAdminSessionHint } from '../constants/auth';
import { BlogPost, TeamMember } from '../types';
import { BLOG_POSTS as MOCK_BLOG, TEAM as MOCK_TEAM } from '../constants/mockData';
import { getTranslation, getCategoryTranslation, getPostSlug, findTeamMember, isPostPublished, formatDateNumeric } from '../lib/utils';
import { useFirestoreCollection, hasStaticCacheLoaded } from '../hooks/useFirestoreData';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { localizedPath, setActiveBlogLanguageTarget } from '../lib/localeRoutes';

type PostFetchStatus = 'loading' | 'found' | 'not_found' | 'error';

export default function BlogPostDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<PostFetchStatus>('loading');
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const [instantClose, setInstantClose] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    if (!hasAdminSessionHint()) return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    Promise.all([import('firebase/auth'), import('../lib/firebase')])
      .then(([{ onAuthStateChanged }, { auth }]) => {
        if (cancelled) return;
        setCurrentUser(auth.currentUser);
        unsubscribe = onAuthStateChanged(auth, (u) => {
          if (cancelled) return;
          setCurrentUser(u);
          if (!u) setAdminSessionHint(false);
        });
      })
      .catch(() => {
        // Ignore auth check failures on public article page
      });

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const isAdmin = isAdminEmail(currentUser?.email);

  const [fontSize, setFontSizeState] = useState<'14px' | '16px' | '18px'>(() => {
    return (localStorage.getItem('preferred-blog-font-size') as '14px' | '16px' | '18px') || '14px';
  });

  const handleFontSizeChange = (size: '14px' | '16px' | '18px') => {
    setFontSizeState(size);
    localStorage.setItem('preferred-blog-font-size', size);
  };

  const currentUrl = window.location.href;

  const isDivorcePost = useMemo(() => {
    if (!post) return false;
    const titleText = getTranslation(post.title, 'tr', post.language).toLowerCase();
    const contentText = getTranslation(post.content, 'tr', post.language).toLowerCase();
    return (
      post.id === 'yurt-disi-bosanma-tanima' ||
      post.id === 'bosanma-tanima' ||
      post.id === '1' ||
      titleText.includes('boşanma') ||
      titleText.includes('tanıma') ||
      contentText.includes('galler mahkemelerinden')
    );
  }, [post]);

  const { data: firestoreBlog, loading: firestoreLoading, error: firestoreError } = useFirestoreCollection<BlogPost>('blog');
  const { data: firestoreTeam } = useFirestoreCollection<TeamMember>('team');
  const { data: firestoreServices } = useFirestoreCollection<any>('services');

  const postCategory = useMemo(() => {
    if (!post) return '';

    const postDisplayLang: 'tr' | 'en' = post.language === 'tr' ? 'tr' : 'en';

    // Prioritize showing the actual selected category chosen when the article was published/saved
    if (post.category) {
      return getCategoryTranslation(post.category, postDisplayLang, firestoreServices);
    }

    // Fallback heuristic overrides for older/mock posts where the category was not explicitly stored
    const contentText = getTranslation(post.content, 'tr', post.language).toLowerCase();
    const isFamilyAndDivorce = 
      post.id?.includes('bosanma') || 
      post.id?.includes('divorce') || 
      contentText.includes('boşanma') || 
      contentText.includes('velayet') ||
      contentText.includes('tanıma') ||
      contentText.includes('tenfiz') ||
      contentText.includes('galler mahkemelerinden');

    if (isFamilyAndDivorce) {
      return postDisplayLang === 'tr' ? 'Aile Hukuku & Tanıma-Tenfiz' : 'International Family Law';
    }

    return '';
  }, [post, firestoreServices]);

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

  const relatedPosts = useMemo(() => {
    if (!post) return [];

    const merged = [...firestoreBlog];
    MOCK_BLOG.forEach(mockPost => {
      if (!merged.find(p => p.id === mockPost.id)) {
        merged.push(mockPost);
      }
    });

    // Remove current post, drafts, and future scheduled posts
    const otherPosts = merged.filter(p => p.id !== post.id && isPostPublished(p));

    // Try same category
    let related = otherPosts
      .filter(p => p.category === post.category)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);

    // Fallback if none in same category
    if (related.length === 0) {
      related = otherPosts
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 2);
    }

    return related;
  }, [post, firestoreBlog]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchPost = async () => {
      if (!id) {
        setPost(null);
        setStatus('not_found');
        setLoading(false);
        return;
      }
      const targetId = id.trim().toLowerCase();

      // If the firestore collections are still loading, wait so we have the full Firestore dataset
      if (firestoreLoading) {
        setLoading(true);
        setStatus('loading');
        return;
      }

      let hadFirestoreError = Boolean(firestoreError);

      try {
        let postData: BlogPost | null = null;

        // 1. Try to find the post in preloaded Firestore posts by slug or ID first (real source of truth)
        if (firestoreBlog && firestoreBlog.length > 0) {
          const match = firestoreBlog.find(p => 
            getPostSlug(p).trim().toLowerCase() === targetId || 
            p.id?.trim().toLowerCase() === targetId
          );
          if (match) {
            postData = match;
          }
        }

        const isUserAdmin = isAdminEmail(currentUser?.email);
        const isAdminPreview = typeof window !== 'undefined' && window.location.search.includes('admin=true');
        const staticBlogsReady = hasStaticCacheLoaded('blog');
        const allowDirectFirestoreFallback = !staticBlogsReady || isUserAdmin || isAdminPreview;

        // 2 & 3. If not found in the preloaded list, only lazy-load and query Firestore directly if static JSON failed or user is an admin
        if (!postData && allowDirectFirestoreFallback) {
          try {
            const [{ collection, query, where, getDocs, doc, getDoc }, { db }] = await Promise.all([
              import('firebase/firestore'),
              import('../lib/firebase'),
            ]);

            try {
              const q = query(collection(db, 'blog'), where('slug', '==', id));
              const querySnapshot = await getDocs(q);
              if (!querySnapshot.empty) {
                const docSnap = querySnapshot.docs[0];
                postData = { id: docSnap.id, ...docSnap.data() } as BlogPost;
              }
            } catch (e) {
              hadFirestoreError = true;
              console.warn('Direct query by slug failed:', e);
            }

            if (!postData) {
              try {
                const postDoc = await getDoc(doc(db, 'blog', id));
                if (postDoc.exists()) {
                  postData = { id: postDoc.id, ...postDoc.data() } as BlogPost;
                }
              } catch (e) {
                hadFirestoreError = true;
                console.warn('Document with ID not found directly, falling back:', e);
              }
            }
          } catch (e) {
            hadFirestoreError = true;
            console.warn('Failed to load Firestore fallback module:', e);
          }
        }

        // 4. Finally, if NOT found anywhere in database, search MOCK_BLOG as an offline/static fallback
        if (!postData) {
          const mockPost = MOCK_BLOG.find(p => 
            getPostSlug(p).trim().toLowerCase() === targetId || 
            p.id?.trim().toLowerCase() === targetId
          );
          if (mockPost) {
            postData = mockPost;
          }
        }

        if (postData) {
          // If the post is not published (draft or scheduled for future), hide it from public visitors
          const isPublished = isPostPublished(postData);

          if (!isPublished && !isUserAdmin) {
            setPost(null);
            setStatus('not_found');
            setLoading(false);
            return;
          }

          setPost(postData);
          setStatus('found');
          setLoading(false);

          // If accessed via non-canonical numeric ID or document ID, normalize route to canonical slug
          const canonicalSlug = getPostSlug(postData);
          if (canonicalSlug && targetId !== canonicalSlug.toLowerCase()) {
            navigate(`/blog/${canonicalSlug}/`, { replace: true });
          }

          // Skip Firestore view counter writes on public static-cache reads to preserve Firestore quota
          if (!staticBlogsReady && isUserAdmin && postData.id) {
            try {
              const viewedKey = `viewed_post_${postData.id}`;
              if (!sessionStorage.getItem(viewedKey)) {
                sessionStorage.setItem(viewedKey, 'true');
                const targetPostId = postData.id;
                Promise.all([import('firebase/firestore'), import('../lib/firebase')])
                  .then(([{ doc, updateDoc, increment }, { db }]) => {
                    const postRef = doc(db, 'blog', targetPostId);
                    return updateDoc(postRef, {
                      views: increment(1)
                    });
                  })
                  .catch(e => console.warn('Could not update views for post:', e));
              }
            } catch (fsErr) {
              console.warn('Error initiating view increment:', fsErr);
            }
          }
        } else {
          // Post was not found in any dataset.
          // Distinguish between communication/network error vs confirmed not found.
          if (hadFirestoreError || (!firestoreBlog || firestoreBlog.length === 0)) {
            // Cannot confidently prove the post does not exist (timeout, network error, or empty collection in offline/sandbox)
            setPost(null);
            setStatus('error');
            setLoading(false);
          } else {
            // Firestore returned a valid dataset cleanly without errors and post is genuinely not present
            setPost(null);
            setStatus('not_found');
            setLoading(false);
          }
        }
      } catch (err) {
        console.error('Error fetching post:', err);
        setPost(null);
        setStatus('error');
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, firestoreBlog, firestoreLoading, firestoreError, currentUser]);

  const author = useMemo(() => {
    if (!post) return null;
    const found = findTeamMember(post.authorId || 'resen-legal', teamMembers);
    if (found) {
      if (found.id === 'resen-legal' || found.name === 'Resen Legal') {
        return {
          ...found,
          bio: {
            en: 'A multidisciplinary law and consultancy firm providing high-end, precise legal solutions in corporate law, immigration, and regulatory compliance for international and local clients.',
            tr: 'Uluslararası ve yerel müvekkiller için şirketler hukuku, göçmenlik ve mevzuata uyum alanlarında üst düzey, hassas hukuki çözümler sunan multidisipliner bir hukuk ve danışmanlık firması.'
          }
        };
      }
      return found;
    }
    return {
      id: 'resen-legal',
      name: 'Resen Legal',
      role: { en: 'Law Firm', tr: 'Hukuk Bürosu' },
      image: '',
      bio: {
        en: 'A multidisciplinary law and consultancy firm providing high-end, precise legal solutions in corporate law, immigration, and regulatory compliance for international and local clients.',
        tr: 'Uluslararası ve yerel müvekkiller için şirketler hukuku, göçmenlik ve mevzuata uyum alanlarında üst düzey, hassas hukuki çözümler sunan multidisipliner bir hukuk ve danışmanlık firması.'
      }
    } as TeamMember;
  }, [post, teamMembers]);

  const postContent = post ? getTranslation(post.content, i18n.language, post.language) : '';

  useEffect(() => {
    if (post) {
      const l = (post.language || '').trim().toLowerCase();
      if (l === 'tr' || l === 'turkish' || l === 'turkce' || l === 'türkçe') {
        document.documentElement.lang = 'tr';
      } else if (l === 'en' || l === 'english' || l === 'ingilizce') {
        document.documentElement.lang = 'en';
      } else {
        const activeLang = i18n.language.startsWith('tr') ? 'tr' : 'en';
        document.documentElement.lang = activeLang;
      }
    } else {
      const activeLang = i18n.language.startsWith('tr') ? 'tr' : 'en';
      document.documentElement.lang = activeLang;
    }
  }, [post, i18n.language]);

  useEffect(() => {
    if (!post) {
      setActiveBlogLanguageTarget(null);
      return;
    }
    const linkedSlugVal = post.linkedPostSlug?.trim();
    if (linkedSlugVal) {
      const isTrP = post.language === 'tr';
      const linkedLangVal: 'tr' | 'en' = post.linkedPostLang || (isTrP ? 'en' : 'tr');
      setActiveBlogLanguageTarget({
        linkedPostSlug: linkedSlugVal,
        linkedPostLang: linkedLangVal,
      });
    } else {
      setActiveBlogLanguageTarget(null);
    }
    return () => {
      setActiveBlogLanguageTarget(null);
    };
  }, [post]);

  // Parse custom editorial intro for the target blog post
  const editorialIntro = useMemo(() => {
    return null;
  }, []);

  // Extract headings and inject IDs with better slugification, along with robust list & block element transformations
  const { processedContent, headings, readingTime } = React.useMemo(() => {
    const targetContent = editorialIntro ? editorialIntro.cleanedHTML : postContent;
    if (!targetContent) return { processedContent: '', headings: [], readingTime: 0 };

    const trMap: Record<string, string> = {
      'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u',
      'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U'
    };

    const slugify = (text: string) => {
      let slug = text;
      Object.keys(trMap).forEach(key => {
        slug = slug.replace(new RegExp(key, 'g'), trMap[key]);
      });
      return slug
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    };

    const div = document.createElement('div');
    div.innerHTML = targetContent;

    // Convert any h1 inside the blog content to h2 for semantic SEO (avoiding duplicate H1s on the page),
    // while copying all styles, classes, and attributes to maintain identical styling.
    const innerH1s = Array.from(div.querySelectorAll('h1'));
    innerH1s.forEach((h1) => {
      const h2 = document.createElement('h2');
      Array.from(h1.attributes).forEach(attr => {
        h2.setAttribute(attr.name, attr.value);
      });
      h2.innerHTML = h1.innerHTML;
      h1.replaceWith(h2);
    });

    // Clean up any nested layout cards/containers in the database HTML (e.g., main, article, section, div wrapper containers)
    // to preserve a clean, natural flow without gray bg, nested card borders/shadows, and boxed styling.
    const wrappingContainers = Array.from(div.querySelectorAll('main, article, section, div'));
    wrappingContainers.forEach((el) => {
      // Determine if this element is an outer structural wrapper (typically main, article, section, or outer-level divs)
      const isWrapper = el.tagName === 'MAIN' || el.tagName === 'ARTICLE' || el.tagName === 'SECTION' || (el.tagName === 'DIV' && (el.parentElement === div || el.parentElement?.parentElement === div));
      
      if (isWrapper) {
        el.removeAttribute('style');
        el.className = '';
      } else {
        // For other elements, filter out the background, border, shadow, rounded, and ring classes to prevent bleed
        if (el.className) {
          let classes = el.className.split(/\s+/);
          classes = classes.filter(cls => {
            const lower = cls.toLowerCase();
            return !(
              lower.startsWith('bg-') ||
              lower.includes('bg-[#') ||
              lower.startsWith('border') ||
              lower.startsWith('shadow') ||
              lower.startsWith('rounded') ||
              lower.startsWith('ring') ||
              lower.includes('card') ||
              lower.includes('shadow-') ||
              lower.includes('border-')
            );
          });
          el.className = classes.join(' ');
        }
        
        const existingStyle = el.getAttribute('style') || '';
        if (existingStyle) {
          const cleanedStyle = existingStyle
            .replace(/background[^;]+;?/gi, '')
            .replace(/border[^;]+;?/gi, '')
            .replace(/box-shadow[^;]+;?/gi, '')
            .replace(/border-radius[^;]+;?/gi, '');
          el.setAttribute('style', cleanedStyle);
        }
      }
    });

    // Clean up inline pasted styles on text elements, while preserving heading typography (like 34px on first H2 and 24px on section H2s)
    const styledInlines = Array.from(div.querySelectorAll('span, p, h2, h3, h4, h5, h6, li, td, th, ol, ul, a'));
    styledInlines.forEach((el) => {
      const isHeading = /^H[1-6]$/i.test(el.tagName);
      const existingStyle = el.getAttribute('style') || '';
      if (existingStyle) {
        let cleanedStyle = existingStyle
          .replace(/background(-color)?\s*:[^;]+;?/gi, '')
          .replace(/color\s*:\s*(rgb\(0,\s*0,\s*0\)|#000000|black);?/gi, '');
        
        // Only strip font-size and line-height overrides on body text (spans, p, li), preserve heading sizes like 34px / 24px
        if (!isHeading) {
          cleanedStyle = cleanedStyle
            .replace(/font-size\s*:\s*\d+(\.\d+)?(px|pt);?/gi, '')
            .replace(/line-height\s*:[^;]+;?/gi, '')
            .replace(/font-family\s*:[^;]+;?/gi, '');
        }
        
        cleanedStyle = cleanedStyle.trim();
        if (cleanedStyle) {
          el.setAttribute('style', cleanedStyle);
        } else {
          el.removeAttribute('style');
        }
      }
    });

    // Replace non-breaking spaces that break word wrapping
    div.innerHTML = div.innerHTML.replace(/&nbsp;/g, ' ');

    // Scope any potentially leaking style tags to .article-content to protect standard page layout/header
    const styleTags = Array.from(div.querySelectorAll('style'));
    styleTags.forEach((styleTag) => {
      let css = styleTag.textContent || '';
      css = css.replace(/(^|[\s,{}])(a|h1|h2|h3|h4|h5|h6|p|li|ul|ol|body|html|table|tr|td|th)([\s,:{])/g, (match, prefix, selector, suffix) => {
        if (selector === 'body' || selector === 'html') {
          return `${prefix}.article-content${suffix}`;
        }
        return `${prefix}.article-content ${selector}${suffix}`;
      });
      styleTag.textContent = css;
    });
    
    // 1. Calculate reading time realistically (Turkish reading speed is ~180-220 wpm)
    const textContent = div.textContent || '';
    const wordCount = textContent.split(/\s+/).filter(Boolean).length;
    const computedTime = Math.ceil(wordCount / 180);
    const estimatedTime = Math.max(computedTime > 0 ? computedTime : 1, 5); // Minimum realistic size is 5 mins for legal posts

    // 2. Extract headings, strip numbers to prevent duplications, and record hierarchy
    const items = Array.from(div.querySelectorAll('h2, h3'));
    
    let h2Count = 0;
    let h3Count = 0;
    const extractedHeadings = items.map((item, index) => {
      const text = item.textContent || '';
      const id = slugify(text);
      const uniqueId = `${id}-${index}`;
      item.id = uniqueId;

      const level = item.tagName.toLowerCase();
      let numberStr = '';
      
      if (level === 'h2') {
        h2Count++;
        h3Count = 0;
        numberStr = `${h2Count}.`;
      } else if (level === 'h3') {
        h3Count++;
        numberStr = h2Count > 0 ? `${h2Count}.${h3Count}.` : `${h3Count}.`;
      }

      // Strip leading numeric digits like "1.", "1-", "1.1." to prevent duplicate listing,
      // but preserve numbers that are part of the header title text (like "18 yaşından gün almış olmak")
      let cleanText = text;
      const headingNumMatch = text.match(/^\s*(\d+(?:\.\d+)*)(?:\s*[\.\-]\s*|\s+)/);
      if (headingNumMatch) {
        const numStr = headingNumMatch[1];
        if (numStr.includes('.')) {
          // Multi-level list numbering (e.g. 1.1), strip it safely
          cleanText = text.replace(/^\s*\d+(?:\.\d+)+\s*[\.\-]?\s*/, '');
        } else {
          // Single digit list prefix (e.g. 1. or 1- or 1 ), strip if <= 12
          const num = parseInt(numStr, 10);
          if (num <= 12) {
            cleanText = text.replace(/^\s*\d+\s*[\.\-]?\s*/, '');
          }
        }
      }

      return {
        id: uniqueId,
        text: cleanText,
        level,
        numberStr
      };
    });

    // 3. Process custom warning and advisory blocks programmatically inside DOM tree (highly reliable)
    const customBlocks = Array.from(div.querySelectorAll('p, blockquote'));
    customBlocks.forEach((node) => {
      const htmlContent = node.innerHTML || '';
      const text = (node.textContent || '').trim();

      const calloutLocale = post?.language === 'tr' ? 'tr-TR' : 'en-US';
      // Check for Critical Warnings (match both mixed-case and Turkish uppercase İ / I)
      const isCritical = /^(Kr[iİ]t[iİ]k Uyar[ıI]|Öneml[iİ] Uyar[ıI]|Warning|Critical Warning)/i.test(text);
      // Check for Practical Advice or Important Notes
      const isAdvisory = /^(Prat[iİ]k Tavs[iİ]ye|Öneml[iİ] Not|Practical Advice|Practical Advisory|Important Note|Not|[iİ]pucu|Note)/i.test(text);

      if (isCritical) {
        const titleMatch = text.match(/^(Kr[iİ]t[iİ]k Uyar[ıI]|Öneml[iİ] Uyar[ıI]|Warning|Critical Warning):?/i);
        const title = (titleMatch ? titleMatch[1] : 'Kritik Uyarı').toLocaleUpperCase(calloutLocale);
        const rawContent = htmlContent
          .replace(/^\s*<strong[^>]*>.*?<\/strong>/i, '') // strip strong tag prefix
          .replace(/^\s*(Kr[iİ]t[iİ]k Uyar[ıI]|Öneml[iİ] Uyar[ıI]|Warning|Critical Warning):?\s*/i, '') // strip text prefix
          .trim();

        const alertDiv = document.createElement('div');
        alertDiv.className = 'resen-callout resen-callout-warning flex gap-3.5 sm:gap-4 shadow-sm break-inside-avoid text-left';
        alertDiv.innerHTML = `
          <div class="text-amber-600 shrink-0 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div class="min-w-0 flex-1">
            <h5 class="resen-callout-title">${title}</h5>
            <div class="resen-callout-body">${rawContent || text}</div>
          </div>
        `;
        node.replaceWith(alertDiv);
      } else if (isAdvisory) {
        const titleMatch = text.match(/^(Prat[iİ]k Tavs[iİ]ye|Öneml[iİ] Not|Practical Advice|Practical Advisory|Important Note|Not|[iİ]pucu|Note):?/i);
        const title = (titleMatch ? titleMatch[1] : 'Pratik Tavsiye').toLocaleUpperCase(calloutLocale);
        const rawContent = htmlContent
          .replace(/^\s*<strong[^>]*>.*?<\/strong>/i, '') // strip strong tag
          .replace(/^\s*(Prat[iİ]k Tavs[iİ]ye|Öneml[iİ] Not|Practical Advice|Practical Advisory|Important Note|Not|[iİ]pucu|Note):?\s*/i, '') // strip text prefix
          .trim();

        const infoDiv = document.createElement('div');
        infoDiv.className = 'resen-callout resen-callout-advisory flex gap-3.5 sm:gap-4 shadow-sm break-inside-avoid text-left';
        infoDiv.innerHTML = `
          <div class="text-emerald-700 shrink-0 mt-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
          </div>
          <div class="min-w-0 flex-1">
            <h5 class="resen-callout-title">${title}</h5>
            <div class="resen-callout-body">${rawContent || text}</div>
          </div>
        `;
        node.replaceWith(infoDiv);
      }
    });

    // 4. Transform lists programmatically (UL Unordered checklists)
    const uls = Array.from(div.querySelectorAll('ul'));
    uls.forEach((ul) => {
      ul.className = "space-y-3 my-6 pl-0 list-none text-left";
      const lis = Array.from(ul.querySelectorAll('li'));
      lis.forEach((li) => {
        const originalContent = li.innerHTML || '';
        li.className = "flex items-start gap-x-3 text-[#1B2220] leading-[1.75]";
        li.innerHTML = `
          <span class="text-brand-gold shrink-0 mt-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <span class="flex-1 min-w-0">${originalContent}</span>
        `;
      });
    });

    // 5. Transform ordered lists (OL Ordered lists)
    const ols = Array.from(div.querySelectorAll('ol'));
    ols.forEach((ol) => {
      ol.className = "space-y-3 my-6 pl-5 list-decimal marker:text-brand-gold marker:font-bold marker:font-mono text-left";
      const lis = Array.from(ol.querySelectorAll('li'));
      lis.forEach((li) => {
        li.className = "pl-1.5 text-[#1B2220] leading-[1.75]";
      });
    });

    // 6. Transform tables programmatically for elegant styling & fully fluid responsiveness
    const tables = Array.from(div.querySelectorAll('table'));
    tables.forEach((table) => {
      // Style headers
      const ths = Array.from(table.querySelectorAll('th'));
      ths.forEach((th) => {
        th.className = "px-4 sm:px-5 py-3.5 bg-brand-navy/5 font-serif text-xs font-bold uppercase tracking-wider text-brand-navy border-b border-brand-navy/15 text-left whitespace-nowrap";
      });

      // Style details
      const tds = Array.from(table.querySelectorAll('td'));
      tds.forEach((td) => {
        td.className = "px-4 sm:px-5 py-3.5 border-b border-brand-navy/10 text-[#1B2220] font-sans leading-relaxed align-top";
      });

      // Zebra rows
      const trs = Array.from(table.querySelectorAll('tbody tr'));
      trs.forEach((tr, index) => {
        tr.className = index % 2 === 0 ? "bg-white hover:bg-brand-navy/[0.015] transition-colors" : "bg-[#fcfbf9]/75 hover:bg-brand-navy/[0.015] transition-colors";
      });

      // Wrap in responsive container
      const wrapper = document.createElement('div');
      wrapper.className = "resen-table-wrapper block max-w-full scrollbar-thin scrollbar-thumb-brand-gold";
      
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
      
      table.className = "w-full border-collapse text-left text-[#1B2220] min-w-[540px]";
    });

    return {
      processedContent: div.innerHTML,
      headings: extractedHeadings,
      readingTime: estimatedTime
    };
  }, [postContent, editorialIntro, post?.language]);

  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -60% 0px' }
    );

    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [headings]);

  const scrollToHeading = (id: string, isMobileClick = false) => {
    const element = document.getElementById(id);
    if (element) {
      // Dynamic offset optimized based on tablet/mobile vs desktop screen sizes.
      // We have a sticky header on mobile and desktop. An offset of 140px on mobile and
      // 150px on desktop positions the headings with perfect visual spacing and margins for optimal reading.
      const offset = window.innerWidth < 1024 ? 140 : 150;
      
      const elementPosition = element.getBoundingClientRect().top;
      const currentScroll = window.scrollY !== undefined ? window.scrollY : window.pageYOffset;
      let offsetPosition = elementPosition + currentScroll - offset;

      // If the mobile Table of Contents content is physically present in the DOM,
      // it means it is about to collapse/unmount, causing the article body below it to shift up.
      // We subtract its physical height to perfectly anticipate and neutralize this layout shift.
      const tocContent = document.getElementById('mobile-toc-content');
      if (tocContent) {
        offsetPosition -= tocContent.offsetHeight;
      }

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const postMetaDescription = useMemo(() => {
    if (!post) return '';
    // 1. Check metaDescription field
    if (post.metaDescription) {
      const metaDescVal = post.metaDescription as any;
      if (typeof metaDescVal === 'string' && metaDescVal.trim()) {
        return metaDescVal.trim();
      } else if (typeof metaDescVal === 'object') {
        const val = getTranslation(metaDescVal, i18n.language, post.language);
        if (val && val.trim()) return val.trim();
      }
    }

    // 2. Check seoMeta field
    if (post.seoMeta) {
      const seoMetaVal = post.seoMeta as any;
      if (typeof seoMetaVal === 'string' && seoMetaVal.trim()) {
        return seoMetaVal.trim();
      } else if (typeof seoMetaVal === 'object') {
        const val = getTranslation(seoMetaVal, i18n.language, post.language);
        if (val && val.trim()) return val.trim();
      }
    }

    // 3. Fallback to excerpt
    if (post.excerpt) {
      const excerptVal = post.excerpt as any;
      if (typeof excerptVal === 'string' && excerptVal.trim()) {
        return excerptVal.trim();
      } else if (typeof excerptVal === 'object') {
        const val = getTranslation(excerptVal, i18n.language, post.language);
        if (val && val.trim()) return val.trim();
      }
    }

    return '';
  }, [post, i18n.language]);

  // Neutral loading or undetermined / network error fallback: renders spinner WITHOUT calling <SEO noIndex />
  if (loading || status === 'loading' || status === 'error') {
    return (
      <div className="min-h-screen bg-bg-deep flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Only definitively confirmed not-found states render the not-found view with <SEO noIndex />
  if (status === 'not_found' || !post) {
    if (status !== 'not_found') {
      return (
        <div className="min-h-screen bg-bg-deep flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    const isTr = i18n.language === 'tr';
    return (
      <div className="min-h-screen bg-bg-deep flex flex-col justify-between font-sans">
        <SEO 
          title={isTr ? 'Makale Bulunamadı' : 'Article Not Found'}
          description={isTr ? 'Aradığınız hukuki makale bulunamadı.' : 'The requested legal advisory article could not be found.'}
          canonical="/blog/"
          noIndex
        />
        <Navbar />
        <div className="text-center max-w-lg mx-auto py-32 px-6 flex-grow flex flex-col justify-center items-center">
          <BookOpen className="w-12 h-12 text-brand-gold/40 mb-6 shrink-0 animate-pulse" />
          <h2 className="font-serif text-2xl text-brand-navy mb-4 font-bold tracking-tight">
            {isTr ? 'Makale Bulunamadı' : 'Article Not Found'}
          </h2>
          <p className="text-xs text-brand-navy/60 leading-relaxed max-w-sm mb-10">
            {isTr 
              ? 'Aradığınız hukuki makale bulunamadı veya henüz yayına alınmadı. Lütfen bağlantıyı kontrol edin veya tüm makalelere göz atın.' 
              : 'The legal article you are looking for could not be found or has not been published yet. Please double check the URL.'
            }
          </p>
          <Link 
            to={localizedPath('/blog/', i18n.language)}
            className="inline-flex items-center gap-2.5 bg-brand-navy text-white px-8 py-4 text-[10px] uppercase tracking-[0.2em] font-black hover:bg-brand-gold hover:text-white transition-all shadow-md hover:shadow-xl rounded-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            {isTr ? 'TÜM MAKALELERE DÖN' : 'RETURN TO ALL ARTICLES'}
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const postTitle = getTranslation(post.title, i18n.language, post.language);
  const postExcerpt = getTranslation(post.excerpt, i18n.language, post.language);

  const currentSlug = getPostSlug(post);
  const linkedSlug = post.linkedPostSlug?.trim();
  const isTurkishPost = post.language === 'tr';
  const postLang: 'tr' | 'en' = isTurkishPost ? 'tr' : 'en';
  const linkedLang: 'tr' | 'en' = post.linkedPostLang || (isTurkishPost ? 'en' : 'tr');

  const alternateLinks = linkedSlug
    ? (() => {
        const currentHref = `https://resenlegal.com/blog/${currentSlug}/`;
        const linkedHref = `https://resenlegal.com/blog/${linkedSlug}/`;
        const enHref =
          postLang === 'en'
            ? currentHref
            : linkedLang === 'en'
            ? linkedHref
            : currentHref;
        return [
          { hrefLang: postLang, href: currentHref },
          { hrefLang: linkedLang, href: linkedHref },
          { hrefLang: 'x-default', href: enHref },
        ];
      })()
    : undefined;
  
  const hasCustomStyling = true;

  const articleStructuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": postTitle,
    "description": postMetaDescription || postExcerpt,
    "image": [post.image],
    "datePublished": post.date,
    "dateModified": post.date, // Assuming modified is same if not available
    "author": {
      "@type": "Person",
      "name": author?.name || "Resen Legal Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Resen Legal & Consultancy",
      "logo": {
        "@type": "ImageObject",
        "url": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://resenlegal.com/blog/${getPostSlug(post)}/`
    }
  };

  return (
    <div className="min-h-screen bg-bg-deep overflow-x-clip blog-print-container">
      <style>{`
        /* Desktop alignment: ensure first-child text/headings start cleanly at top without stripping callouts or table wrappers */
        .article-content > *:first-child:not(.resen-callout):not(.resen-table-wrapper) {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }

        /* Force transparent & borderless layouts only for pasted structural wrappers — NEVER callouts or table wrappers */
        .article-content main,
        .article-content section,
        .article-content > div:not(.resen-callout):not(.resen-table-wrapper) {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          border: none !important;
          border-width: 0 !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          --tw-shadow: 0 0 #0000 !important;
          --tw-ring-width: 0px !important;
          padding-top: 0 !important;
          margin-top: 0 !important;
        }

        .article-content article {
          background: var(--card-bg) !important;
          background-color: var(--card-bg) !important;
          background-image: none !important;
          border: none !important;
          border-width: 0 !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          --tw-shadow: 0 0 #0000 !important;
          --tw-ring-width: 0px !important;
          padding-top: 0 !important;
          margin-top: 0 !important;
        }

        /* Explicit vertical rhythm, darker charcoal text (#1B2220), and crisp typography (default 14px) */
        .article-content {
          color: #1B2220;
          font-size: var(--article-font-size, 14px);
        }

        .article-content p {
          font-size: var(--article-font-size, 14px) !important;
          color: #1B2220;
          margin-top: 0;
          margin-bottom: 1.35em;
          line-height: 1.78 !important;
        }

        .article-content li,
        .article-content blockquote,
        .article-content td,
        .article-content span,
        .article-content a:not([class*="heading"]) {
          font-size: var(--article-font-size, 14px) !important;
          line-height: 1.75 !important;
        }

        .article-content li,
        .article-content td,
        .article-content blockquote {
          color: #1B2220;
        }

        .article-content strong {
          color: #0d3b32;
          font-weight: 600;
        }

        .article-content a:not([class*="heading"]) {
          color: #8f6f2c;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .article-content a:not([class*="heading"]):hover {
          color: #0d3b32;
        }

        .article-content h2 {
          font-family: Georgia, serif;
          font-size: 1.55em;
          font-weight: 600;
          line-height: 1.3;
          color: #0d3b32;
          border-left: 3px solid #b89b5e;
          padding-left: 14px;
          margin-top: 2.25rem;
          margin-bottom: 1rem;
        }

        .article-content h3 {
          font-family: Georgia, serif;
          font-size: 1.25em;
          font-weight: 600;
          line-height: 1.35;
          color: #0d3b32;
          margin-top: 1.75rem;
          margin-bottom: 0.75rem;
        }

        /* Callout boxes (Advisory / Note & Warning) */
        .article-content .resen-callout {
          border-radius: 4px;
          padding: 18px 22px;
          margin: 24px 0;
        }

        .article-content .resen-callout-advisory {
          background-color: #f3f7f5;
          border-left: 4px solid #0d6e58;
        }

        .article-content .resen-callout-warning {
          background-color: #fffbeb;
          border-left: 4px solid #d97706;
        }

        .article-content .resen-callout-title {
          font-family: var(--font-sans);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: #0d3b32;
          margin: 0 0 6px 0;
          text-transform: uppercase;
        }

        .article-content .resen-callout-body {
          color: #1B2220;
          font-size: var(--article-font-size, 14px);
          line-height: 1.72;
          margin: 0;
          padding: 0;
        }

        .article-content .resen-callout p:last-child {
          margin-bottom: 0;
        }

        /* Table wrappers & non-splitting headers */
        .article-content .resen-table-wrapper {
          margin: 24px 0;
          overflow-x: auto;
          width: 100%;
          border: 1px solid rgba(6, 78, 59, 0.12);
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(6, 78, 59, 0.06);
          background-color: #ffffff;
        }

        .article-content th {
          font-size: 12px !important;
          line-height: 1.4 !important;
          word-break: normal !important;
          overflow-wrap: normal !important;
          white-space: nowrap !important;
          color: #0d3b32;
        }

        .article-content td {
          word-break: normal;
          overflow-wrap: break-word;
          color: #1B2220;
        }

        .article-content img {
          max-width: 100%;
          height: auto;
          border-radius: 4px;
        }

        .article-content pre {
          max-width: 100%;
          overflow-x: auto;
        }

        .article-content span {
          background: transparent !important;
          background-color: transparent !important;
          color: inherit !important;
        }

        @media print {
          /* Hide unnecessary elements: navigation, footer, sharing, comments, ads, back link */
          nav, 
          footer, 
          header,
          .fixed,
          .blog-back-button,
          .blog-share-card,
          .blog-related-posts,
          .blog-back-to-top,
          #navbar, 
          #footer,
          .navbar,
          .footer,
          .comments,
          .comment-box,
          .ads,
          .advertisement,
          .blog-hero-overlay,
          .blog-hero-badge {
            display: none !important;
          }

          /* Force backgrounds during print execution */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Page-level resetting for canvas printing */
          body, html, .blog-print-container {
            background: white !important;
            background-color: white !important;
            color: black !important;
            font-family: "Georgia", "Times New Roman", serif !important;
            font-size: 12pt !important;
          }

          /* Typography serif rules and black coloring */
          .blog-print-container h1, 
          .blog-print-container h2, 
          .blog-print-container h3, 
          .blog-print-container h4, 
          .blog-print-container p, 
          .blog-print-container span, 
          .blog-print-container li, 
          .blog-print-container a,
          .blog-print-container time,
          .blog-print-container button,
          .blog-print-container div {
            font-family: "Georgia", "Times New Roman", serif !important;
            color: black !important;
          }

          /* Hierarchy and size specifications */
          .blog-print-container p, 
          .blog-print-container li, 
          .blog-print-container span, 
          .blog-print-container button {
            font-size: 12pt !important;
            line-height: 1.6 !important;
          }
          .blog-print-container h1 {
            font-size: 26pt !important;
            line-height: 1.2 !important;
            margin-bottom: 15pt !important;
            font-weight: bold !important;
          }
          .blog-print-container h2 {
            font-size: 18pt !important;
            line-height: 1.3 !important;
            margin-top: 20pt !important;
            margin-bottom: 12pt !important;
            font-weight: bold !important;
          }
          .blog-print-container h3 {
            font-size: 14pt !important;
            line-height: 1.4 !important;
            margin-top: 15pt !important;
            margin-bottom: 10pt !important;
            font-weight: bold !important;
          }

          /* Non-colored underlined link standards */
          .blog-print-container a {
            color: black !important;
            text-decoration: underline !important;
          }

          /* Stream columns vertically instead of parallel column layout */
          .blog-grid-layout {
            display: block !important;
          }
          aside, main, .lg\\:col-span-8, .lg\\:col-span-4 {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Hero details simplification */
          .blog-hero-header {
            height: auto !important;
            min-height: 0 !important;
            padding: 0 !important;
            margin-bottom: 25pt !important;
            background: transparent !important;
          }
          .blog-hero-header img {
            max-height: 250px !important;
            width: 100% !important;
            object-fit: cover !important;
            margin-bottom: 15pt !important;
            border-radius: 4px !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          /* Keep Contents card with light gray background and border */
          .blog-toc-card {
            background-color: #f5f5f5 !important;
            background: #f5f5f5 !important;
            border: 1px solid #cccccc !important;
            padding: 20px !important;
            margin-bottom: 30px !important;
            box-shadow: none !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          /* Remove decorative block shadows/margins/padding from core content sheet */
          .blog-content-card {
            background: transparent !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
          }

          /* Page break optimizations */
          h1, h2, h3, h4, h5, h6 {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          img, picture, figure, blockquote, pre, table, .blog-toc-card {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>
      <SEO 
        title={post.metaTitle || postTitle}
        description={postMetaDescription}
        keywords={post.seoKeywords ? `${postTitle}, ${postCategory}, ${post.seoKeywords}` : `${postTitle}, ${postCategory}, legal insights, blog`}
        image={post.image}
        article={true}
        publishedTime={post.date}
        author={author?.name}
        section={postCategory}
        isBlogDetail={true}
        canonical={`/blog/${currentSlug}/`}
        structuredData={articleStructuredData}
        lang={post.language}
        disableSuffix={!!post.metaTitle}
        alternateLinks={alternateLinks}
      />
      
      <Navbar />

      {isAdmin && !isPostPublished(post) && (
        <div className="bg-amber-600 text-white text-center py-2.5 px-4 text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 sticky top-0 z-50 shadow-md">
          <Clock className="w-4 h-4 text-amber-200 shrink-0" />
          <span>
            {(post as any).status === 'draft'
              ? 'YÖNETİCİ ÖNİZLEMESİ: Bu makale henüz TASLAK durumundadır ve ziyaretçilere gösterilmemektedir.'
              : `YÖNETİCİ ÖNİZLEMESİ: Bu makale ${post.publishAt ? new Date(post.publishAt).toLocaleString('tr-TR') : 'belirlenen tarihte'} yayınlanmak üzere ZAMANLANMIŞTIR.`}
          </span>
        </div>
      )}

      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-brand-gold z-50 origin-left"
        style={{ scaleX }}
      />

      <main lang={postLang} className="pt-20 md:pt-24 pb-20 md:pb-24 overflow-x-clip">
        {/* Shortened Hero Header with high-contrast screen styling */}
        <div lang={postLang} className="relative h-[34vh] md:h-[45vh] min-h-[280px] md:min-h-[300px] w-full overflow-hidden blog-hero-header">
          <img 
            src={post.image || null} 
            alt={post.imageAlt || postTitle}
            className="w-full h-full object-cover animate-fade-in"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-brand-navy/75 backdrop-blur-[1px] blog-hero-overlay" />
          
          <div className="absolute inset-0 flex items-center justify-center px-4 md:px-6">
            <div className="max-w-4xl w-full text-center space-y-4 md:space-y-6">
              <div className="flex justify-center flex-wrap gap-2.5">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 px-3.5 py-1 bg-brand-gold/25 backdrop-blur-md rounded-full text-[10px] uppercase tracking-[0.25em] font-extrabold text-brand-gold border border-brand-gold/30 blog-hero-badge animate-fadeIn"
                >
                  <Tag className="w-3 h-3" />
                  {postCategory}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-navy/80 backdrop-blur-md rounded-full text-[10px] font-extrabold text-white border border-white/10 uppercase tracking-[0.1em] animate-fadeIn"
                >
                  <span>{isTurkishPost ? 'DİL: TR' : 'LANG: EN'}</span>
                </motion.div>
              </div>
              
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif text-white tracking-tight leading-tight md:leading-snug max-w-3xl mx-auto"
              >
                {postTitle}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-brand-offwhite/60"
              >
                <div className="flex items-center gap-1.5 text-[10px] md:text-xs uppercase tracking-widest font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-brand-gold" />
                  {formatDateNumeric(post.date)}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] md:text-xs uppercase tracking-widest font-semibold">
                  <Clock className="w-3.5 h-3.5 text-brand-gold" />
                  {isTurkishPost ? `${readingTime} DK OKUMA` : `${readingTime} MIN READ`}
                </div>
                {author && (
                  <div className="flex items-center gap-1.5 text-[10px] md:text-xs font-semibold">
                    <span className="uppercase tracking-tight opacity-40">
                      {isTurkishPost ? 'YAZAN:' : 'WRITTEN BY'}
                    </span>
                    <span className="text-white hover:text-brand-gold transition-colors">{author.name}</span>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 mt-6 sm:mt-10 md:mt-20 w-full">
          {/* Back to Blog Button */}
          <div className={`mb-5 sm:mb-8 md:mb-10 blog-back-button${linkedSlug ? ' flex flex-wrap items-center justify-between gap-3 sm:gap-4' : ''}`}>
            <Link 
              to={isTurkishPost ? '/tr/blog/' : '/blog/'}
              className="inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.2em] font-black text-brand-navy/60 hover:text-brand-gold transition-all py-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              {isTurkishPost ? 'BLOG’A DÖN' : 'BACK TO BLOG'}
            </Link>
            {linkedSlug && (
              <Link
                to={`/blog/${linkedSlug}/`}
                lang={linkedLang}
                onClick={() => {
                  if (i18n.language !== linkedLang) {
                    i18n.changeLanguage(linkedLang);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-brand-navy/15 hover:border-brand-gold text-brand-navy hover:text-brand-gold shadow-sm hover:shadow transition-all text-[10px] uppercase tracking-[0.18em] font-bold"
              >
                <Globe className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <span>{linkedLang === 'en' ? 'Read in English →' : 'Türkçe Oku →'}</span>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start w-full blog-grid-layout">
            {/* Left Column: Sticky Desktop Table of Contents, Reading Options, and Sharing */}
            <aside lang={postLang} className="hidden lg:block lg:col-span-4 mt-0 pt-0 w-full lg:sticky lg:top-28 self-start">
              <div className="mt-0 pt-0 space-y-6">
                {/* Table of Contents Card (Desktop Only) */}
                {headings.length > 0 && (
                  <div className="bg-white border border-brand-navy/10 p-6 md:p-7 rounded-sm shadow-sm hover:shadow-md transition-shadow duration-300 w-full blog-toc-card mt-0">
                    <div className="flex items-center gap-3 text-brand-gold mb-5 pb-3.5 border-b border-brand-navy/5">
                      <div className="w-8 h-[1px] bg-brand-gold" />
                      <span className="text-[10px] uppercase tracking-[0.3em] font-black">
                        {isTurkishPost ? 'İÇİNDEKİLER' : 'CONTENTS'}
                      </span>
                    </div>
                    
                    <nav className="space-y-3.5 max-h-[42vh] overflow-y-auto pr-2 custom-scrollbar">
                      {headings.map((heading) => (
                        <button
                          key={heading.id}
                          onClick={() => scrollToHeading(heading.id)}
                          className={`group relative flex items-start gap-3 text-left transition-all duration-300 w-full py-0.5 ${
                            heading.level === 'h3' ? 'pl-6 text-[11px]' : 'text-xs font-semibold'
                          }`}
                        >
                          {/* Left Accent indicator when active */}
                          <span className={`absolute -left-3 top-0 h-full w-[2px] transition-all duration-300 ${
                            activeId === heading.id ? 'bg-brand-gold' : 'bg-transparent'
                          }`} />
                          
                          {/* Hierarchical Numbering */}
                          <span className="font-mono text-[10px] text-brand-gold opacity-80 select-none shrink-0 min-w-[20px] pt-0.5">
                            {heading.numberStr}
                          </span>
                          
                          {/* Text label */}
                          <span className={`${
                            activeId === heading.id 
                              ? 'text-brand-gold font-bold translate-x-1' 
                              : 'text-brand-navy/65 font-medium group-hover:text-brand-gold group-hover:translate-x-1'
                          } transition-all duration-300 leading-relaxed`}>
                            {heading.text}
                          </span>
                        </button>
                      ))}
                    </nav>

                    <div className="mt-5 pt-4 border-t border-brand-navy/5 blog-back-to-top">
                      <button 
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="text-[10px] uppercase tracking-widest font-black text-brand-navy/45 hover:text-brand-gold transition-colors flex items-center gap-2"
                      >
                        <div className="w-4 h-[1px] bg-brand-navy/20" />
                        {isTurkishPost ? 'YUKARI ÇIK' : 'BACK TO TOP'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Font Size Settings Card (Desktop Only) */}
                <div className="bg-white border border-brand-navy/10 p-6 rounded-sm shadow-sm hover:shadow-md transition-all duration-300 w-full blog-font-size-card">
                  <div className="flex items-center gap-3 text-brand-gold mb-4 pb-3 border-b border-brand-navy/5">
                    <Type className="w-4 h-4 text-brand-gold" />
                    <span className="text-[10px] uppercase tracking-[0.3em] font-black">
                      {isTurkishPost ? 'OKUMA SEÇENEKLERİ' : 'READING OPTIONS'}
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-brand-navy/65 block mb-2">
                        {isTurkishPost ? 'YAZI BOYUTU' : 'ARTICLE FONT SIZE'}
                      </span>
                      <div className="flex gap-2">
                        {(['14px', '16px', '18px'] as const).map((size) => (
                          <button
                            key={size}
                            onClick={() => handleFontSizeChange(size)}
                            className={`flex-1 py-2 text-xs font-semibold rounded-sm border transition-all duration-300 ${
                              fontSize === size
                                ? 'bg-brand-navy text-white border-brand-navy shadow-sm'
                                : 'bg-transparent text-brand-navy/65 border-brand-navy/10 hover:border-brand-gold hover:text-brand-gold'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Share Insights (Desktop Only) */}
                <div className="bg-white/60 border border-brand-navy/10 p-6 rounded-sm w-full blog-share-card">
                  <p className="text-[10px] uppercase tracking-widest font-black text-brand-navy/45 mb-4">
                    {isTurkishPost ? 'PAYLAŞ' : 'SHARE INSIGHTS'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a 
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-brand-navy/10 flex items-center justify-center text-brand-navy/65 hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5] transition-all"
                      title="Share on LinkedIn"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                    <a 
                      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(postTitle)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-brand-navy/10 flex items-center justify-center text-brand-navy/65 hover:bg-black hover:text-white hover:border-black transition-all"
                      title="Share on X"
                    >
                      <X className="w-4 h-4" />
                    </a>
                    <a 
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-brand-navy/10 flex items-center justify-center text-brand-navy/65 hover:bg-[#1877f2] hover:text-white hover:border-[#1877f2] transition-all"
                      title="Share on Facebook"
                    >
                      <Facebook className="w-4 h-4" />
                    </a>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(currentUrl);
                        setShowCopyFeedback(true);
                        setTimeout(() => setShowCopyFeedback(false), 2000);
                      }}
                      className="w-10 h-10 rounded-full border border-brand-navy/10 flex items-center justify-center text-brand-navy/65 hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-all relative"
                      title={isTurkishPost ? 'Bağlantıyı Kopyala' : 'Copy Link'}
                    >
                      {showCopyFeedback ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Column: Main Content */}
            <div className="lg:col-span-8 mt-0 pt-0 w-full min-w-0 self-start">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className={`w-full mt-0 pt-0 blog-content-card ${
                  hasCustomStyling 
                    ? 'bg-white border border-brand-navy/10 p-5 sm:p-8 md:p-12 rounded-sm shadow-sm' 
                    : ''
                }`}
              >
                {/* Mobile & Tablet Table of Contents - Collapsible Accordion (Hidden on Desktop) */}
                {headings.length > 0 && (
                  <div className={`lg:hidden border border-brand-navy/10 rounded-sm mb-5 overflow-hidden transition-all shadow-sm ${
                    hasCustomStyling ? 'bg-white' : 'bg-[#fafafc]'
                  }`}>
                    <button
                      onClick={() => setIsMobileTocOpen(!isMobileTocOpen)}
                      className="w-full px-4 py-3.5 min-h-[44px] flex items-center justify-between text-brand-navy hover:text-brand-gold transition-colors font-serif"
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4 text-brand-gold shrink-0" />
                        <span className="text-sm font-semibold tracking-wide text-brand-navy">
                          {isTurkishPost ? 'İçindekiler' : 'Contents'}
                        </span>
                        <span className="inline-flex items-center justify-center text-[10px] font-mono bg-brand-gold/15 text-brand-gold font-bold px-1.5 py-0.5 rounded-full min-w-[20px] h-[18px]">
                          {headings.length}
                        </span>
                      </div>
                      <motion.div
                        animate={{ rotate: isMobileTocOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="w-4 h-4 text-brand-navy/40" />
                      </motion.div>
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isMobileTocOpen && (
                        <motion.div
                          id="mobile-toc-content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={instantClose ? { duration: 0 } : { duration: 0.25, ease: "easeInOut" }}
                        >
                          <div className="px-5 pb-4 pt-1 border-t border-brand-navy/5 bg-white">
                            <nav className="space-y-1 max-h-[300px] overflow-y-auto pr-1">
                              {headings.map((heading) => (
                                <button
                                  key={heading.id}
                                  onClick={() => {
                                    setInstantClose(true);
                                    setIsMobileTocOpen(false);
                                    // With instantClose=true, the accordion collapses instantly in 0ms.
                                    // A tiny 30ms timeout is perfectly matched for the next repainting cycle to find the static element positions
                                    // and smoothly scroll to the exact heading offset with 100% precision!
                                    setTimeout(() => {
                                      scrollToHeading(heading.id, false);
                                      setInstantClose(false);
                                    }, 30);
                                  }}
                                  className={`group flex items-start gap-3.5 text-left transition-all w-full py-2.5 border-b border-brand-navy/5 last:border-0 hover:bg-brand-gold/5 rounded-sm px-1.5 -mx-1.5 ${
                                    heading.level === 'h3' ? 'pl-6 text-[12px]' : 'text-xs font-semibold'
                                  }`}
                                >
                                  <span className="font-mono text-[10px] text-brand-gold shrink-0 min-w-[20px] pt-0.5">
                                    {heading.numberStr}
                                  </span>
                                  <span className={`${
                                    activeId === heading.id 
                                      ? 'text-brand-gold font-bold font-serif' 
                                      : 'text-brand-navy/70 hover:text-brand-gold font-medium'
                                  } leading-relaxed flex-1`}>
                                    {heading.text}
                                  </span>
                                </button>
                              ))}
                            </nav>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                {editorialIntro && (
                  <div className="border border-brand-navy/10 bg-gradient-to-br from-[#faf6f0] to-[#f4f7fa] p-8 md:p-10 rounded-sm mb-12 shadow-sm relative overflow-hidden break-inside-avoid page-break-inside-avoid blog-toc-card">
                    {/* Elegant Background Accents */}
                    <div className="absolute right-0 top-0 w-32 h-32 bg-brand-gold/5 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="flex flex-col gap-6 relative z-10">
                      {/* Subtitle / Topic Category Header */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[10px] uppercase tracking-[0.3em] font-extrabold text-brand-gold px-2.5 py-1 bg-brand-gold/10 rounded-sm">
                          {editorialIntro.category}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-navy/60 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                          {editorialIntro.location}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-navy/40 sm:ml-auto font-mono">
                          {editorialIntro.seriesIndex}
                        </span>
                      </div>

                      {/* Elegant Title */}
                      <div className="space-y-3">
                        <h3 className="text-2xl md:text-3xl font-serif text-brand-navy tracking-tight leading-tight">
                          {editorialIntro.title}
                        </h3>
                        <div className="w-16 h-[2px] bg-brand-gold" />
                      </div>

                      {/* Description Paragraph */}
                      {editorialIntro.description && (
                        <p className="text-sm md:text-base text-brand-navy/85 font-light leading-relaxed border-l-2 border-brand-gold/40 pl-4 italic">
                          {editorialIntro.description}
                        </p>
                      )}

                      {/* Visual Series Guideline / Progress Timeline */}
                      <div className="mt-4 pt-6 border-t border-brand-navy/5">
                        <div className="flex items-center gap-2 mb-4">
                          <Layers className="w-4 h-4 text-brand-gold" />
                          <span className="text-[11px] uppercase tracking-widest font-black text-brand-navy/60">
                            {i18n.language === 'en' ? 'GUIDE CONTENT & ARTICLES' : 'REHBER İÇERİĞİ VE MAKALELER'}
                          </span>
                        </div>
                        
                        {/* 3-Step Series Stepper */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-brand-navy/5 p-4 rounded-sm border-l-4 border-brand-gold relative">
                            <div className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 rounded-full bg-brand-gold text-white text-[9px] font-bold font-mono">
                              1
                            </div>
                            <div className="text-[9px] uppercase tracking-wider font-bold text-brand-gold mb-1">
                              {i18n.language === 'en' ? 'Currently Reading' : 'Şu Anda Okunuyor'}
                            </div>
                            <p className="text-xs font-semibold text-brand-navy leading-normal">
                              {i18n.language === 'en' ? 'Legal Basis and Core Concepts' : 'Hukuki Dayanak ve Temel Kavramlar'}
                            </p>
                          </div>

                          <div className="bg-white/40 p-4 rounded-sm border border-brand-navy/5 flex flex-col justify-between hover:bg-white/80 transition-colors">
                            <div>
                              <div className="text-[9px] uppercase tracking-wider font-bold text-brand-navy/40 mb-1">
                                {i18n.language === 'en' ? '2nd Article of the Series' : 'Serinin 2. Yazısı'}
                              </div>
                              <p className="text-xs font-medium text-brand-navy/80 leading-normal">
                                {i18n.language === 'en' ? 'Administrative and Judicial Processes' : 'İdari ve Yargısal Süreçler'}
                              </p>
                            </div>
                          </div>

                          <div className="bg-white/40 p-4 rounded-sm border border-brand-navy/5 flex flex-col justify-between hover:bg-white/80 transition-colors">
                            <div>
                              <div className="text-[9px] uppercase tracking-wider font-bold text-brand-navy/40 mb-1">
                                {i18n.language === 'en' ? '3rd Article of the Series' : 'Serinin 3. Yazısı'}
                              </div>
                              <p className="text-xs font-medium text-brand-navy/80 leading-normal">
                                {i18n.language === 'en' ? 'Critical Risks and Statute of Limitations Trap' : 'Kritik Riskler ve Zamanaşımı Tuzağı'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="w-full text-left max-w-none mt-0 pt-0">
                  {/* Mobile Font Size Selection Bar (Hidden on Desktop) */}
                  <div lang={postLang} className="lg:hidden flex flex-wrap items-center justify-between gap-2 bg-white border border-brand-navy/10 px-3.5 py-2.5 rounded-sm shadow-sm mb-6">
                    <div className="flex items-center gap-2 text-brand-navy/70">
                      <Type className="w-4 h-4 text-brand-gold shrink-0" />
                      <span className="text-[11px] uppercase tracking-wider font-bold">
                        {isTurkishPost ? 'YAZI BOYUTU' : 'ARTICLE FONT SIZE'}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {(['14px', '16px', '18px'] as const).map((size) => (
                        <button
                          key={size}
                          onClick={() => handleFontSizeChange(size)}
                          className={`min-h-[44px] min-w-[52px] px-3 py-2 text-xs font-semibold rounded-sm border transition-all duration-300 ${
                            fontSize === size
                              ? 'bg-brand-navy text-white border-brand-navy shadow-sm'
                              : 'bg-transparent text-brand-navy/70 border-brand-navy/15'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div 
                    lang={postLang}
                    className="max-w-none article-content text-[#1B2220] [overflow-wrap:break-word] w-full mt-0 pt-0"
                    style={{ '--article-font-size': fontSize } as React.CSSProperties}
                    dangerouslySetInnerHTML={{ __html: processedContent }}
                  />
                </div>

                {author && (() => {
                  const authorRoleText =
                    typeof author.role === 'string'
                      ? author.role
                      : author.role?.[postLang] || author.role?.en || author.role?.tr || '';
                  const authorBioText =
                    typeof author.bio === 'string'
                      ? author.bio
                      : author.bio?.[postLang] || author.bio?.en || author.bio?.tr || '';

                  return (
                    <section
                      lang={isTurkishPost ? 'tr' : 'en'}
                      className="bg-[#faf9f5] border border-brand-navy/10 border-l-[3px] border-l-brand-gold rounded-[4px] p-6 sm:p-8 mt-10 text-left"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 mb-4 border-b border-brand-navy/10">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold mb-1.5 not-italic">
                            {isTurkishPost ? 'YAZAR HAKKINDA' : 'ABOUT THE AUTHOR'}
                          </div>
                          <h4 className="font-serif text-[22px] font-semibold text-brand-navy leading-snug">
                            {author.name}
                          </h4>
                          {authorRoleText && (
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-navy/60 mt-1">
                              {authorRoleText}
                            </p>
                          )}
                        </div>
                        <Link
                          to={localizedPath('/team/', postLang)}
                          className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-navy hover:text-brand-gold border-b border-brand-gold/60 pb-0.5 transition-colors shrink-0"
                        >
                          {isTurkishPost ? 'EKİBİMİZİ TANIYIN →' : 'MEET OUR TEAM →'}
                        </Link>
                      </div>
                      {authorBioText && (
                        <p className="text-[14.5px] leading-[1.78] text-[#1B2220] not-italic w-full">
                          {authorBioText}
                        </p>
                      )}
                    </section>
                  );
                })()}

                {/* Mobile-Only Share Box (hidden on lg) */}
                <div lang={isTurkishPost ? 'tr' : 'en'} className="lg:hidden mt-10 pt-8 border-t border-brand-navy/5 blog-share-card">
                  <p className="text-[10px] uppercase tracking-widest font-black text-brand-navy/45 mb-4">
                    {isTurkishPost ? 'PAYLAŞ' : 'SHARE INSIGHTS'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a 
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-[#d1d5db] flex items-center justify-center text-brand-navy/60 hover:bg-[#0077b5] hover:text-white hover:border-[#0077b5] transition-all"
                      title={isTurkishPost ? "LinkedIn'de Paylaş" : 'Share on LinkedIn'}
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                    <a 
                      href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(postTitle)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-[#d1d5db] flex items-center justify-center text-brand-navy/60 hover:bg-black hover:text-white hover:border-black transition-all"
                      title={isTurkishPost ? "X'te Paylaş" : 'Share on X'}
                    >
                      <X className="w-4 h-4" />
                    </a>
                    <a 
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full border border-[#d1d5db] flex items-center justify-center text-brand-navy/60 hover:bg-[#1877f2] hover:text-white hover:border-[#1877f2] transition-all"
                      title={isTurkishPost ? "Facebook'ta Paylaş" : 'Share on Facebook'}
                    >
                      <Facebook className="w-4 h-4" />
                    </a>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(currentUrl);
                        setShowCopyFeedback(true);
                        setTimeout(() => setShowCopyFeedback(false), 2000);
                      }}
                      className="h-10 px-4 rounded-full border border-[#d1d5db] inline-flex items-center gap-2 text-xs font-semibold text-brand-navy/75 hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-all"
                      title={
                        showCopyFeedback
                          ? (isTurkishPost ? 'Kopyalandı' : 'Copied')
                          : (isTurkishPost ? 'Bağlantıyı Kopyala' : 'Copy Link')
                      }
                    >
                      {showCopyFeedback ? <Check className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
                      <span>
                        {showCopyFeedback
                          ? (isTurkishPost ? 'Kopyalandı' : 'Copied')
                          : (isTurkishPost ? 'Bağlantıyı Kopyala' : 'Copy Link')}
                      </span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Related Posts Section */}
          <div
            lang={isTurkishPost ? 'tr' : 'en'}
            className="mt-20 md:mt-32 pt-14 md:pt-20 border-t border-brand-navy/5 blog-related-posts"
          >
            <div className="flex flex-col items-center text-center justify-center mb-16 gap-6 max-w-2xl mx-auto">
              <div className="flex flex-col items-center w-full">
                <div className="text-[10px] uppercase tracking-[0.4em] font-medium text-brand-gold mb-4 text-center">
                  {isTurkishPost ? 'OKUMAYA DEVAM EDİN' : 'CONTINUE READING'}
                </div>
                <h3 className="text-3xl md:text-5xl font-serif text-brand-navy text-center leading-tight">
                  {isTurkishPost ? 'İlgili Makaleler' : 'Related Insights'}
                </h3>
              </div>
              <Link 
                to={isTurkishPost ? '/tr/blog/' : '/blog/'}
                className="text-[10px] uppercase font-black text-brand-gold border-b border-brand-gold/25 pb-2 hover:border-brand-gold transition-all inline-block tracking-[0.25em]"
              >
                {isTurkishPost ? 'Tüm Yazıları Gör' : 'Explore All Posts'}
              </Link>
            </div>

            {relatedPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {relatedPosts.map((rPost) => {
                  const rPostLang: 'tr' | 'en' = rPost.language === 'tr' ? 'tr' : 'en';
                  return (
                    <motion.article
                      key={rPost.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="group flex flex-col h-full bg-white/50 rounded-sm border border-transparent hover:border-brand-gold/20 transition-all duration-500 shadow-sm hover:shadow-xl hover:shadow-brand-navy/5"
                    >
                      <Link to={`/blog/${getPostSlug(rPost)}/`} className="flex flex-col h-full p-4">
                        <div className="aspect-[16/9] bg-gray-100 rounded-sm overflow-hidden mb-6 relative shrink-0">
                          <img 
                            src={rPost.image || null} 
                            alt={getTranslation(rPost.title, postLang, rPost.language)}
                            width={640}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="space-y-4 flex flex-col flex-grow">
                          <div className="text-brand-gold text-[10px] uppercase tracking-widest font-bold">
                            {getCategoryTranslation(rPost.category, postLang, firestoreServices)}
                          </div>
                          <h4
                            lang={rPostLang}
                            className="text-2xl font-serif text-brand-navy group-hover:text-brand-gold transition-colors leading-tight"
                          >
                            {getTranslation(rPost.title, postLang, rPost.language)}
                          </h4>
                          <div className="flex items-center justify-between pt-6 mt-auto border-t border-brand-navy/5">
                            <div className="flex items-center gap-2 px-4 py-2 bg-brand-navy/5 group-hover:bg-brand-gold group-hover:text-white rounded-sm text-[10px] uppercase tracking-[0.2em] font-black text-brand-navy transition-all duration-300">
                              {isTurkishPost ? 'Devamını Oku' : 'Continue Reading'} <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </div>
                            {rPost.authorId && (
                              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">
                                <span className="opacity-50">{isTurkishPost ? 'YAZAR:' : 'BY'}</span>
                                <span className="text-brand-navy">
                                  {findTeamMember(rPost.authorId, teamMembers)?.name || 'Resen Legal'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
