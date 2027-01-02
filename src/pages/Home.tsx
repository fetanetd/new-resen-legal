import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import Team from '../components/Team';
import BlogCarousel from '../components/BlogCarousel';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { isTrPath, localizedPath, buildBilingualAlternateLinks } from '../lib/localeRoutes';

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

export default function Home() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isTrRoute = isTrPath(location.pathname);
  const routeLang: 'tr' | 'en' = isTrRoute ? 'tr' : 'en';

  useEffect(() => {
    let activeCleanup: (() => void) | null = null;

    const startHashScroll = () => {
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }

      const rawHash = window.location.hash;
      if (!rawHash || rawHash.length <= 1) return;

      let targetId = rawHash.substring(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch {
        // Keep raw hash id if malformed URI component
      }

      if (targetId.trim().toLowerCase() === 'contact') {
        navigate(localizedPath('/contact/', routeLang), { replace: true });
        return;
      }

      let cancelled = false;
      let lastBodyHeight = document.body.scrollHeight;
      let rafId: number | null = null;
      let resizeObserver: ResizeObserver | null = null;
      const timers: number[] = [];

      const scrollToTarget = (behavior: ScrollBehavior) => {
        if (cancelled) return;
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior, block: 'start' });
        }
      };

      const stopTracking = () => {
        if (cancelled) return;
        cancelled = true;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        timers.forEach((id) => window.clearTimeout(id));
        timers.length = 0;
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        }
        window.removeEventListener('wheel', handleUserInteract);
        window.removeEventListener('touchstart', handleUserInteract);
        window.removeEventListener('keydown', handleKeyDown);
      };

      const handleUserInteract = () => {
        stopTracking();
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (SCROLL_KEYS.has(e.key)) {
          stopTracking();
        }
      };

      window.addEventListener('wheel', handleUserInteract, { passive: true });
      window.addEventListener('touchstart', handleUserInteract, { passive: true });
      window.addEventListener('keydown', handleKeyDown);

      // Initial scroll once paint is ready
      rafId = window.requestAnimationFrame(() => {
        scrollToTarget('smooth');
      });

      // Re-align immediately whenever async sections above the target expand page height
      if (typeof ResizeObserver !== 'undefined' && document.body) {
        resizeObserver = new ResizeObserver(() => {
          if (cancelled) return;
          const nextHeight = document.body.scrollHeight;
          if (nextHeight !== lastBodyHeight) {
            lastBodyHeight = nextHeight;
            scrollToTarget('auto');
          }
        });
        resizeObserver.observe(document.body);
      }

      // Fallback alignment timers during the 2000ms settling window
      [150, 450, 1000, 1600].forEach((delay) => {
        const timerId = window.setTimeout(() => {
          scrollToTarget('auto');
        }, delay);
        timers.push(timerId);
      });

      // Automatically stop tracking after 2000ms
      const expiryTimer = window.setTimeout(() => {
        stopTracking();
      }, 2000);
      timers.push(expiryTimer);

      activeCleanup = stopTracking;
    };

    startHashScroll();
    window.addEventListener('hashchange', startHashScroll);

    return () => {
      window.removeEventListener('hashchange', startHashScroll);
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }
    };
  }, [location.hash, navigate]);

  const homeStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://resenlegal.com/#website",
        "name": "Resen Legal",
        "alternateName": ["Resen Legal & Consultancy", "Resen"],
        "url": "https://resenlegal.com/"
      },
      {
        "@type": "LegalService",
        "@id": "https://resenlegal.com/#organization",
        "name": "Resen Legal & Consultancy",
        "url": "https://resenlegal.com/",
        "logo": "https://res.cloudinary.com/dlrsifk2y/image/upload/v1797462150/icon-192_rn4aoe.png",
        "description": "Expert legal consultancy specializing in Immigration Law, Corporate Law, and GDPR. Resen Legal & Consultancy provides professional advice for international and local legal matters.",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Istanbul",
          "addressCountry": "TR"
        },
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "customer service",
          "email": "info@resenlegal.com"
        },
        "sameAs": [
          "https://www.linkedin.com/company/resenlegal"
        ]
      },
      {
        "@type": "Person",
        "@id": "https://resenlegal.com/#fetanet-darioglu",
        "name": "Fetanet Darıoğlu",
        "alternateName": [
          "Fetanet Darioglu",
          "Mr. Fetanet Darıoğlu",
          "Mr. Fetanet Darioglu",
          "Av. Fetanet Darıoğlu"
        ],
        "honorificPrefix": "Mr.",
        "gender": "https://schema.org/Male",
        "pronouns": "he/him",
        "jobTitle": "Founder & Principal Lawyer",
        "email": "fetanet@resenlegal.com",
        "image": "https://res.cloudinary.com/dlrsifk2y/image/upload/f_auto,q_auto/fetanet_y230cj",
        "url": "https://resenlegal.com/#team",
        "worksFor": {
          "@id": "https://resenlegal.com/#organization"
        },
        "knowsLanguage": ["Turkish", "English"]
      }
    ]
  };

  const homeTitle = isTrRoute
    ? 'Resen Hukuk & Danışmanlık | Önemli Meseleleri Sizin İçin Çözüyoruz.'
    : 'Resen Legal & Consultancy | We handle the matters that matter.';

  const homeDescription = isTrRoute
    ? 'Yabancılar ve vatandaşlık hukuku, gayrimenkul, miras, aile hukuku, şirketler hukuku ve KVKK/GDPR uyumu alanlarında uluslararası ve yerel müvekkiller için uzman Türk hukuku danışmanlığı.'
    : `${t('hero.subtext')} Explore our specialized legal services in immigration, corporate law, and GDPR compliance.`;

  const homeKeywords = isTrRoute
    ? 'hukuki danışmanlık, yabancılar hukuku, vatandaşlık hukuku, şirketler hukuku, gayrimenkul hukuku, miras hukuku, KVKK uyumu, Türk hukuku, Resen Hukuk'
    : 'legal services, immigration law, corporate legal counsel, GDPR compliance, Turkish law, international legal consultancy';

  return (
    <div className="min-h-screen">
      <SEO 
        title={homeTitle}
        disableSuffix={true}
        description={homeDescription}
        keywords={homeKeywords}
        image="https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png"
        canonical={localizedPath('/', routeLang)}
        alternateLinks={buildBilingualAlternateLinks('/')}
        lang={routeLang}
        structuredData={homeStructuredData}
      />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <div className="h-24 bg-bg-deep" />
        <Team />
        <BlogCarousel />
        <Contact showWhatsApp={true} />
      </main>
      <Footer />
    </div>
  );
}
