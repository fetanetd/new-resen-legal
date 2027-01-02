import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { isAdminEmail, hasAdminSessionHint, setAdminSessionHint } from '../constants/auth';
import LegalModal from './LegalModal';
import { localizedPath } from '../lib/localeRoutes';

const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [modalContent, setModalContent] = useState<{ title: string; content: string } | null>(null);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    if (!hasAdminSessionHint()) return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    Promise.all([import('firebase/auth'), import('../lib/firebase')])
      .then(([{ onAuthStateChanged }, { auth }]) => {
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (u) => {
          if (cancelled) return;
          setUser(u);
          if (!u) {
            setAdminSessionHint(false);
          }
        });
      })
      .catch(() => {
        // Ignore auth check failures on public pages
      });

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      const [{ signOut }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      await signOut(auth);
      setAdminSessionHint(false);
    } catch {
      // Ignore logout failure
    }
  };

  const isAdmin = isAdminEmail(user?.email);

  const dataProtectionContent = t('legal.dataProtection.content');
  const cookiePolicyContent = t('legal.cookiePolicy.content');
  const privacyPolicyContent = t('legal.privacyPolicy.content');

  return (
    <>
      <footer
        lang={i18n.language?.startsWith('tr') ? 'tr' : 'en'}
        className="bg-bg-deep pt-8 pb-20 lg:pb-10 border-t border-theme-border transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Top Section: Logo & Legal Glossary Link */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-2">
            <Link 
              to={localizedPath('/', i18n.language)} 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 group shrink-0"
            >
              <span className="text-xl font-serif font-bold tracking-tighter text-brand-navy">
                RESEN <span className="font-normal text-brand-gold">LEGAL</span>
              </span>
            </Link>

            <Link
              to={localizedPath('/glossary/', i18n.language)}
              className="text-[11px] leading-none uppercase tracking-[0.16em] font-medium text-[#8a6f30] hover:text-brand-navy border border-[#d8ccb2]/80 bg-[#faf7f0] px-2.5 py-1 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {i18n.language?.startsWith('tr') ? 'HUKUK SÖZLÜĞÜ →' : 'LEGAL GLOSSARY →'}
            </Link>
          </div>
          
          {/* Middle Section: Centered Tagline - Highly Compact */}
          <div className="py-6 flex justify-center items-center">
            <div className="text-[11px] md:text-xs uppercase tracking-[0.55em] font-semibold text-brand-navy/75 text-center leading-relaxed max-w-2xl px-4">
              {t('footer.tagline')}
            </div>
          </div>

          {/* Bottom Section: Legal and Copyright - Reduced spacing */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6 border-t border-theme-border/15">
            <div className="flex flex-wrap justify-center md:justify-start gap-x-8 gap-y-2">
              <button 
                onClick={() => setModalContent({ title: t('legal.dataProtection.title'), content: dataProtectionContent })}
                className="text-[11px] uppercase tracking-[0.14em] font-medium text-brand-navy/75 hover:text-brand-gold transition-colors"
              >
                {t('legal.dataProtection.label')}
              </button>
              <button 
                onClick={() => setModalContent({ title: t('legal.cookiePolicy.title'), content: cookiePolicyContent })}
                className="text-[11px] uppercase tracking-[0.14em] font-medium text-brand-navy/75 hover:text-brand-gold transition-colors"
              >
                {t('legal.cookiePolicy.label')}
              </button>
              <button 
                onClick={() => setModalContent({ title: t('legal.privacyPolicy.title'), content: privacyPolicyContent })}
                className="text-[11px] uppercase tracking-[0.14em] font-medium text-brand-navy/75 hover:text-brand-gold transition-colors"
              >
                {t('legal.privacyPolicy.label')}
              </button>
            </div>
            
            <div className="flex items-center gap-8">
              <div className="text-[11px] tracking-[0.15em] text-brand-navy/75 uppercase font-medium">
                &copy; {new Date().getFullYear()} Resen Legal. {t('footer.rights')}
              </div>

               {/* subtle Logout if user is logged in */}
               {user && (
                 <div className="border-inline-start border-theme-border/20 ps-8 flex items-center gap-4">
                    {isAdmin && (
                      <span className="text-[9px] uppercase tracking-widest font-bold bg-brand-gold/10 text-[#8a6f30] px-2 py-0.5 rounded-sm">
                        Admin
                      </span>
                    )}
                    <button 
                      onClick={handleLogout}
                      className="text-[9px] uppercase tracking-widest font-bold text-brand-navy/75 hover:text-[#8a6f30] transition-colors flex items-center gap-1"
                      title="Logout"
                    >
                      <LogOut className="w-3 h-3" />
                    </button>
                  </div>
               )}
            </div>
          </div>
        </div>
      </footer>

      <LegalModal 
        isOpen={!!modalContent} 
        onClose={() => setModalContent(null)} 
        title={modalContent?.title || ''} 
        content={modalContent?.content || ''} 
      />
    </>
  );
};

export default Footer;
