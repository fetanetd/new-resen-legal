import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import About from '../components/About';
import Contact from '../components/Contact';
import { isTrPath, localizedPath, buildBilingualAlternateLinks } from '../lib/localeRoutes';

export default function AboutPage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isTrRoute = isTrPath(location.pathname);
  const routeLang: 'tr' | 'en' = isTrRoute ? 'tr' : 'en';
  const isTr = isTrRoute || (i18n.language || 'en').startsWith('tr');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-bg-deep">
      <SEO 
        title={isTrRoute ? 'Hakkımızda' : 'About Us'}
        description={
          isTrRoute
            ? "Türkiye'de ve yurt dışında yaşayan müvekkiller için miras, gayrimenkul, tapu, Mavi Kart ve yabancı boşanma tanıma/tenfiz süreçlerinde Türk hukuku temsili."
            : "Turkish lawyers advising international & UK clients on inheritance, property, Mavi Kart, divorce recognition, and cross-border legal matters in Turkey."
        }
        keywords={
          isTrRoute
            ? "Türk avukat, miras hukuku, gayrimenkul davaları, tapu işlemleri, Mavi Kart hukuk, yabancı boşanma tanıma tenfiz, Resen Hukuk"
            : "Turkish lawyers, Turkish law UK clients, inheritance law Turkey, property disputes Turkey, Mavi Kart lawyer, UK divorce recognition Turkey, Resen Legal"
        }
        canonical={localizedPath('/about/', routeLang)}
        alternateLinks={buildBilingualAlternateLinks('/about/')}
        lang={routeLang}
      />
      
      <Navbar />

      <main className="pt-24">
        {/* Banner */}
        <div className="relative h-[40vh] min-h-[300px] w-full bg-brand-navy flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img 
              src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80" 
              alt="Legal Background" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative z-10 text-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] uppercase tracking-[0.4em] text-brand-gold mb-4 font-bold"
            >
              {t('about.excellenceIntegrity')}
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-serif text-white mb-6"
            >
              {t('nav.about')}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="w-24 h-1 bg-brand-gold mx-auto"
            />
          </div>
        </div>

        <About />
        
        <section className="bg-[#FDFCFB] border-t border-brand-navy/10 py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            {/* Top header row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-b border-brand-navy/10">
              <div>
                <div className="text-xs uppercase tracking-[0.35em] font-medium text-brand-gold mb-3">
                  {isTr ? 'TÜRK HUKUKU · YURT DIŞI MÜVEKKİL HİZMETLERİ' : 'TURKISH LAW · CROSS-BORDER PRACTICE'}
                </div>
                <h2 className="text-3xl md:text-4xl font-serif text-brand-navy">
                  {isTr ? "Türkiye'de Yerel Uzmanlık, Yurt Dışından Doğrudan Erişim" : 'Based in Turkey, Accessible from Abroad'}
                </h2>
              </div>
              <Link
                to={localizedPath('/team/', i18n.language)}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-brand-navy border-b border-brand-gold/70 pb-1 hover:text-brand-gold transition-colors shrink-0 self-start md:self-auto"
              >
                {isTr ? 'Ekibimizle Tanışın' : 'Meet Our Team'}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 2-column intro */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12 text-sm md:text-[15px] leading-relaxed text-brand-navy/80 font-light">
              <p>
                {isTr
                  ? "Resen Hukuk & Danışmanlık, Türk hukuku kapsamındaki tüm dava ve danışmanlık süreçlerinde müvekkillerini temsil eder. Başta İngiltere olmak üzere Birleşik Krallık genelinde ve yurt dışında yerleşik bireylere, ailelere ve şirketlere hizmet veriyoruz."
                  : 'Resen Legal & Consultancy advises and represents clients on matters governed by Turkish law. We act for individuals, families, and businesses based overseas, including clients throughout the United Kingdom, particularly England.'}
              </p>
              <p>
                {isTr
                  ? "Türkiye'de taşınmazı, miras hakkı veya aile hukuku işlemi bulunan Türk vatandaşları, çifte vatandaşlar, Mavi Kart sahipleri ve Britanya vatandaşları başlıca müvekkil grubumuzu oluşturur. Veraset ve miras intikali, ortaklığın giderilmesi (izale-i şuyu), tapu ve gayrimenkul uyuşmazlıkları ile İngiltere boşanma kararlarının Türkiye'de tanınması, nüfusa tescili ve tenfizi süreçlerini yürütüyoruz."
                  : 'Our clients include Turkish citizens, dual nationals, Mavi Kart holders, and British nationals with property, inheritance, or other legal matters in Turkey. We handle inheritance proceedings, disputes between co-owners, property transactions, title deed matters, and property disputes, as well as the recognition and registration of UK divorce orders in Turkey and, where necessary, enforcement of related orders.'}
              </p>
            </div>

            {/* 2 cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              <div className="bg-white border border-brand-navy/10 border-t-2 border-t-brand-gold/70 rounded-sm p-8">
                <div className="text-[10px] uppercase tracking-[0.28em] font-semibold text-brand-gold mb-2">
                  {isTr ? '01 · Vekaletname' : '01 · Power of Attorney'}
                </div>
                <h3 className="text-xl font-serif text-brand-navy mb-3">
                  {isTr ? "Türkiye'ye Gelmeden Süreç Takibi" : 'Acting on Your Behalf from Abroad'}
                </h3>
                <p className="text-sm leading-relaxed text-brand-navy/75 font-light">
                  {isTr
                    ? "Dosyanın niteliğine göre, düzenlenecek uygun bir vekaletname ile Türkiye'deki işlemlerinizi sizin adınıza yürütebiliyoruz. Sürecin başında hangi belgelerin gerektiğini ve herhangi bir aşamada şahsen bulunmanızın zorunlu olup olmadığını açıkça paylaşıyoruz. Türk vatandaşları vekaletnameyi Türk konsolosluklarında düzenleyebilir; yabancı uyruklu müvekkillerimiz için ise noter onayı, apostil ve yeminli tercüme adımlarını baştan sona yönlendiriyoruz."
                    : 'Depending on the matter, we can act on your behalf in Turkey under a suitable power of attorney. We explain which documents and authorisations are required and whether you need to attend any stage in person. Turkish citizens may arrange a power of attorney at a Turkish consulate; for other clients, we advise on the relevant notarisation, apostille, and translation requirements.'}
                </p>
              </div>

              <div className="bg-white border border-brand-navy/10 border-t-2 border-t-brand-gold/70 rounded-sm p-8">
                <div className="text-[10px] uppercase tracking-[0.28em] font-semibold text-brand-gold mb-2">
                  {isTr ? '02 · Şeffaflık' : '02 · Transparency'}
                </div>
                <h3 className="text-xl font-serif text-brand-navy mb-3">
                  {isTr ? 'Ön Görüşme ve Ücretlendirme' : 'Consultations & Fees'}
                </h3>
                <p className="text-sm leading-relaxed text-brand-navy/75 font-light">
                  {isTr ? (
                    <>
                      <strong className="font-medium text-brand-navy">Hukuki danışmanlık görüşmelerimiz ücretlidir.</strong>{' '}
                      Görüşme ücreti ve kapsamı randevu öncesinde karşılıklı olarak netleştirilir. Görüşmede mevcut belgelerinizi ve durumunuzu inceler, hukuki seçeneklerinizi ve atılması gereken adımları açıkça ortaya koyarız. Dosyanızı bizimle yürütmeye karar vermeniz halinde, işe başlamadan önce çalışma kapsamı ve vekalet ücreti üzerinde yazılı olarak mutabık kalırız.
                    </>
                  ) : (
                    <>
                      <strong className="font-medium text-brand-navy">Legal consultations are chargeable.</strong>{' '}
                      The fee and scope are confirmed in advance of your appointment. During the consultation, we review the information you provide, discuss your legal options, and outline the proposed next steps. If you wish to instruct us further, we agree the scope of our work and the applicable fees before proceeding.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Jurisdiction Notice box */}
            <div className="border-l-2 border-brand-navy bg-brand-navy/[0.035] px-6 py-5 rounded-r-sm">
              <div className="text-[10px] uppercase tracking-[0.28em] font-semibold text-brand-navy mb-1.5">
                {isTr ? 'Yetki Alanı Notu' : 'Jurisdiction Notice'}
              </div>
              <p className="text-xs md:text-[13px] leading-relaxed text-brand-navy/75">
                {isTr
                  ? "Verdiğimiz danışmanlık ve avukatlık hizmeti yalnızca Türk hukuku ve Türkiye'deki yargısal/idari süreçleri kapsar. Konunun Birleşik Krallık hukuku yönünden de değerlendirme gerektirmesi halinde, ilgili Birleşik Krallık yargı çevresinde yetkili bir hukukçudan ayrıca görüş alınmalıdır."
                  : 'Our advice and representation concern Turkish law and proceedings in Turkey. Where a matter also requires advice on UK law, that advice should be obtained from an appropriately qualified practitioner in the relevant UK jurisdiction.'}
              </p>
            </div>
          </div>
        </section>

        <Contact />
      </main>

      <Footer />
    </div>
  );
}
