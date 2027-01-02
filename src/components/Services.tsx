import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FileText,
  Gavel,
  Globe,
  Heart,
  HelpCircle,
  Home,
  Landmark,
  Navigation,
  Scale,
  Shield,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SERVICES as MOCK_SERVICES } from '../constants/mockData';
import { getTranslation } from '../lib/utils';
import { useFirestoreCollectionOnce } from '../hooks/useFirestoreData';
import { Service } from '../types';
import { localizedPath } from '../lib/localeRoutes';

const SERVICE_ICONS: Record<string, LucideIcon> = {
  Briefcase,
  Globe,
  Home,
  Navigation,
  Scale,
  Heart,
  ShieldCheck,
  Gavel,
  Users,
  Building2,
  FileText,
  Shield,
  Landmark,
  Compass,
  Award,
  BookOpen,
  HelpCircle,
};

interface ServicesProps {
  hideHeader?: boolean;
}

export default function Services({ hideHeader = false }: ServicesProps) {
  const { t, i18n } = useTranslation();
  const { data: firestoreServices, loading } = useFirestoreCollectionOnce<Service>('services');

  const services = React.useMemo(() => {
    const merged = [...firestoreServices];
    MOCK_SERVICES.forEach(mockService => {
      if (!merged.find(s => s.id === mockService.id)) {
        merged.push(mockService as any as Service);
      }
    });
    return merged.sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [firestoreServices]);

  return (
    <section id="services" className={hideHeader ? "py-16 md:py-20 bg-bg-deep transition-colors duration-300" : "py-24 bg-bg-deep transition-colors duration-300"}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {!hideHeader && (
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-serif text-brand-navy mb-4">
              {t('nav.services')}
            </h2>
            <div className="w-12 h-1 bg-brand-gold mx-auto" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {services.map((service, index) => {
            const IconComponent = SERVICE_ICONS[service.icon] || HelpCircle;
            const serviceTitle = getTranslation(service.title, i18n.language);
            const isTr = i18n.language?.startsWith('tr');
            return (
              <motion.div
                key={service.id}
                /* Animasyon 1 (Yüklenme/Reveal) ve Animasyon 2 (Hover Boyutlama/Yükselme) geçici olarak duraklatıldı */
                initial={false}
                className="group p-8 border border-theme-border hover:border-brand-gold hover:shadow-2xl hover:shadow-brand-gold/10 transition-all duration-500 rounded-sm flex flex-col h-full bg-card-bg"
                aria-label={t('accessibility.serviceCard', { service: serviceTitle })}
              >
                <div className="w-14 h-14 bg-bg-deep flex items-center justify-center rounded-sm mb-8 group-hover:bg-brand-navy transition-colors duration-500 overflow-hidden shrink-0">
                  <IconComponent className="w-6 h-6 text-brand-navy group-hover:text-brand-offwhite group-hover:scale-110 transition-all duration-500" />
                </div>
                <h3 className="text-2xl font-serif text-brand-navy mb-4">
                  {serviceTitle}
                </h3>
                <p className="text-gray-600 leading-relaxed font-light mb-8">
                  {getTranslation(service.description, i18n.language)}
                </p>
                <Link 
                  to={localizedPath(`/service/${service.id}/`, i18n.language)}
                  className="mt-auto text-xs uppercase tracking-widest font-bold text-brand-navy hover:text-brand-gold flex items-center gap-2 group-hover:gap-4 transition-all"
                >
                  {t('common.learnMore')}
                  <span className="sr-only"> {isTr ? `— ${serviceTitle}` : `about ${serviceTitle}`}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
