import React, { useEffect } from 'react';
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

export default function Home() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.location.hash) {
        const id = window.location.hash.substring(1);
        const element = document.getElementById(id);
        if (element) {
          // Small timeout to ensure DOM is fully rendered
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }
    };

    handleScroll();
    window.addEventListener('hashchange', handleScroll);
    return () => window.removeEventListener('hashchange', handleScroll);
  }, []);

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
          "telephone": "+90 546 796 28 54",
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

  const homeTitle = i18n.language === 'en' 
    ? 'Resen Legal & Consultancy | We handle the matters that matter.' 
    : `Resen Legal & Consultancy | ${t('hero.slogan')}`;

  return (
    <div className="min-h-screen">
      <SEO 
        title={homeTitle}
        disableSuffix={true}
        description={`${t('hero.subtext')} Explore our specialized legal services in immigration, corporate law, and GDPR compliance.`}
        keywords="legal services, immigration law, corporate legal counsel, GDPR compliance, Turkish law, international legal consultancy"
        image="https://res.cloudinary.com/dlrsifk2y/image/upload/c_scale,w_256,h_256/v1797467472/resen-legal-og-square-cream-600x600_udjzoh.png"
        canonical="/"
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
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
