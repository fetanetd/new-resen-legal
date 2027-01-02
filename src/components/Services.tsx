import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SERVICES as MOCK_SERVICES } from '../constants/mockData';
import { getTranslation } from '../lib/utils';
import { useFirestoreCollectionOnce } from '../hooks/useFirestoreData';
import { Service } from '../types';
import { localizedPath } from '../lib/localeRoutes';

interface ServicesProps {
  hideHeader?: boolean;
}

export default function Services({ hideHeader = false }: ServicesProps) {
  const { t, i18n } = useTranslation();
  const { data: firestoreServices } = useFirestoreCollectionOnce<Service>('services');

  const services = React.useMemo(() => {
    const merged = [...firestoreServices];
    MOCK_SERVICES.forEach(mockService => {
      if (!merged.find(s => s.id === mockService.id)) {
        merged.push(mockService as any as Service);
      }
    });
    return merged.sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [firestoreServices]);

  const isTr = i18n.language?.startsWith('tr');

  return (
    <section
      id="services"
      className={
        hideHeader
          ? 'py-14 md:py-20 bg-bg-deep transition-colors duration-300'
          : 'py-16 md:py-24 bg-bg-deep transition-colors duration-300'
      }
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {!hideHeader && (
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-4xl md:text-5xl font-serif text-brand-navy mb-4">
              {t('nav.services')}
            </h2>
            <div className="w-12 h-1 bg-brand-gold mx-auto" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => {
            const serviceTitle = getTranslation(service.title, i18n.language);
            return (
              <motion.div
                key={service.id}
                initial={false}
                className="group p-6 bg-white border border-brand-navy/10 hover:border-[#8a6f30]/50 hover:shadow-xl hover:shadow-brand-navy/5 transition-all duration-300 rounded-sm flex flex-col h-full"
                aria-label={t('accessibility.serviceCard', { service: serviceTitle })}
              >
                <div className="flex-grow">
                  <h3 className="text-xl md:text-2xl font-serif font-medium text-brand-navy mb-3 leading-snug group-hover:text-[#8a6f30] transition-colors">
                    {serviceTitle}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-light">
                    {getTranslation(service.description, i18n.language)}
                  </p>
                </div>

                <Link
                  to={localizedPath(`/service/${service.id}/`, i18n.language)}
                  className="mt-6 pt-4 border-t border-brand-navy/10 flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] font-semibold text-brand-navy hover:text-[#8a6f30] transition-colors"
                >
                  <span>
                    {t('common.learnMore')}
                    <span className="sr-only">
                      {' '}
                      {isTr ? `— ${serviceTitle}` : `about ${serviceTitle}`}
                    </span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-[#8a6f30] shrink-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
