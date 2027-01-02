import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Contact from '../components/Contact';
import { isTrPath, localizedPath, buildBilingualAlternateLinks } from '../lib/localeRoutes';

// Optional: paste your Cal.com or Google Calendar appointment scheduling URL here to enable direct online booking in 1 line.
const BOOKING_URL = '';

export default function ContactPage() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const isTrRoute = isTrPath(location.pathname);
  const routeLang: 'tr' | 'en' = isTrRoute ? 'tr' : 'en';
  const isTr = isTrRoute || (i18n.language || 'en').startsWith('tr');
  const canonicalPath = localizedPath('/contact/', routeLang);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const contactStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: isTrRoute ? 'İletişim | Resen Hukuk & Danışmanlık' : 'Contact Us | Resen Legal & Consultancy',
    url: `https://resenlegal.com${canonicalPath}`,
    description: isTrRoute
      ? 'Türkiye merkezli Resen Hukuk & Danışmanlık ile iletişime geçin. İngiltere ve yurt dışındaki müvekkiller için Türk hukuku danışmanlığı ve temsili.'
      : 'Based in Türkiye, advising and representing UK and overseas clients on Turkish law. Contact Resen Legal & Consultancy for confidential consultation inquiries.',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Resen Legal & Consultancy',
      url: 'https://resenlegal.com/',
    },
  };

  return (
    <div className="min-h-screen bg-bg-deep" lang={routeLang}>
      <SEO
        title={isTrRoute ? 'İletişim' : 'Contact Us'}
        description={
          isTrRoute
            ? 'Türkiye merkezli Resen Hukuk & Danışmanlık ile iletişime geçin. İngiltere ve yurt dışından erişilebilir Türk hukuku danışmanlığı; kapsam ve ücret randevu öncesinde teyit edilir.'
            : 'Based in Türkiye, advising and representing UK and overseas clients on Turkish law. Contact Resen Legal & Consultancy for consultations on citizenship, immigration, property, inheritance, and corporate matters.'
        }
        keywords={
          isTrRoute
            ? 'Resen Hukuk iletişim, hukuki danışmanlık randevu, Türkiye avukat, yurt dışı müvekkil Türk hukuku, yabancılar hukuku danışmanlık'
            : 'contact Resen Legal, Turkish lawyer consultation, Turkish law firm Türkiye, Turkish law advice UK clients, book legal consultation Turkey'
        }
        canonical={canonicalPath}
        alternateLinks={buildBilingualAlternateLinks('/contact/')}
        lang={routeLang}
        structuredData={contactStructuredData}
      />

      <Navbar />

      <main className="pt-24">
        {/* Refined Emerald Hero Header */}
        <div className="relative min-h-[300px] py-16 md:py-20 w-full bg-brand-navy flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img
              src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80"
              alt={isTr ? 'Resen Hukuk İletişim' : 'Resen Legal Contact'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative z-10 max-w-3xl mx-auto text-center px-6">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="text-4xl md:text-6xl font-serif text-white mb-5"
            >
              {isTr ? 'İletişim' : 'Contact Us'}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-24 h-1 bg-brand-gold mx-auto"
            />

            {BOOKING_URL && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.32 }}
                className="mt-6"
              >
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-brand-gold hover:bg-brand-gold/90 text-white text-xs uppercase tracking-[0.2em] font-bold px-7 py-3.5 rounded-sm shadow-lg transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{isTr ? 'Online Randevu Planla' : 'Book a Consultation Online'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </motion.div>
            )}
          </div>
        </div>

        <Contact showWhatsApp={true} standalonePage={true} />
      </main>

      <Footer />
    </div>
  );
}
