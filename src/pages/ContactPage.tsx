import React, { useEffect } from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Contact from '../components/Contact';

// Optional: paste your Cal.com or Google Calendar appointment scheduling URL here to enable direct online booking in 1 line.
const BOOKING_URL = '';

export default function ContactPage() {
  const { i18n } = useTranslation();
  const isTr = (i18n.language || 'tr').startsWith('tr');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const contactStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: isTr ? 'İletişim | Resen Hukuk & Danışmanlık' : 'Contact Us | Resen Legal & Consultancy',
    url: 'https://resenlegal.com/contact/',
    description: isTr
      ? 'Resen Hukuk & Danışmanlık ile iletişime geçin. İstanbul ve Londra bağlantılı Türk hukuku danışmanlığı, randevu ve hızlı iletişim kanalları.'
      : 'Contact Resen Legal & Consultancy in Istanbul and London for confidential Turkish law advice and consultation inquiries.',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Resen Legal & Consultancy',
      url: 'https://resenlegal.com/',
    },
  };

  return (
    <div className="min-h-screen bg-bg-deep" lang={isTr ? 'tr' : 'en'}>
      <SEO
        title={isTr ? 'İletişim' : 'Contact Us'}
        description={
          isTr
            ? 'İstanbul ve Londra bağlantılı Türk hukuku danışmanlığı için Resen Hukuk & Danışmanlık ile iletişime geçin. Danışmanlık kapsamı ve ücreti randevu öncesinde teyit edilir.'
            : 'Contact Resen Legal & Consultancy in Istanbul and London for Turkish law consultations on citizenship, immigration, property, inheritance, and corporate matters.'
        }
        keywords={
          isTr
            ? 'Resen Hukuk iletişim, hukuki danışmanlık randevu, İstanbul avukat, Londra Türk avukat, yabancılar hukuku danışmanlık'
            : 'contact Resen Legal, Turkish lawyer consultation, Istanbul London law firm, Turkish law advice, book legal consultation Turkey'
        }
        canonical="/contact/"
        lang={isTr ? 'tr' : 'en'}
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
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] uppercase tracking-[0.4em] text-brand-gold mb-4 font-bold"
            >
              {isTr ? 'RESEN HUKUK & DANIŞMANLIK · İSTANBUL & LONDRA' : 'RESEN LEGAL & CONSULTANCY · ISTANBUL & LONDON'}
            </motion.div>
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
              className="w-24 h-1 bg-brand-gold mx-auto mb-6"
            />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-sm md:text-[15px] text-brand-offwhite/90 font-light leading-relaxed max-w-2xl mx-auto bg-white/[0.06] border border-brand-gold/30 rounded-sm px-5 py-3.5"
            >
              {isTr
                ? 'Hukuki danışmanlık hizmetlerimiz ücrete tabi olup kapsam ve ücret randevu öncesinde teyit edilir.'
                : 'We charge for legal consultations. The scope and fee are confirmed in advance before your appointment.'}
            </motion.p>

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
