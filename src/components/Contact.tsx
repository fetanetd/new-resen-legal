import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, MapPin, Send, CheckCircle, MessageCircle, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SERVICES } from '../constants/mockData';
import { getTranslation } from '../lib/utils';
import LegalModal from './LegalModal';

interface ContactProps {
  showWhatsApp?: boolean;
  standalonePage?: boolean;
}

export default function Contact({ showWhatsApp = true, standalonePage = false }: ContactProps) {
  const { t, i18n } = useTranslation();
  const isTr = (i18n.language || 'tr').startsWith('tr');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    department: SERVICES[0].title.en,
    message: ''
  });

  const whatsappUrl = 'https://wa.me/message/MB2KW3YUIOK5M1';

  const handleWhatsAppClick = () => {
    (window as any).gtag?.('event', 'whatsapp_click', {
      page_path: window.location.pathname
    });
  };

  const validateEmail = (email: string) => {
    return /^[^@]+@[^@]+\.[^@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedCountry = formData.country.trim();
    const trimmedMessage = formData.message.trim();

    // Client-side validation
    if (trimmedName.length < 2) {
      setErrorMessage(t('form.errorNameShort'));
      return;
    }
    if (!validateEmail(trimmedEmail)) {
      setErrorMessage(t('form.errorEmailInvalid'));
      return;
    }
    if (trimmedMessage.length < 5) {
      setErrorMessage(t('form.errorMessageShort'));
      return;
    }
    if (!consentAccepted) {
      setErrorMessage(
        isTr
          ? 'Lütfen devam etmek için Aydınlatma Metni\'ni onaylayın.'
          : 'Please accept the Data Protection Notice to continue.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const metaParts: string[] = [];
      if (trimmedPhone) metaParts.push(`[Tel: ${trimmedPhone}]`);
      if (trimmedCountry) metaParts.push(`[Ülke: ${trimmedCountry}]`);
      const enrichedMessage =
        metaParts.length > 0
          ? `${metaParts.join(' ')}\n\n${trimmedMessage}`
          : trimmedMessage;

      const [{ collection, addDoc, serverTimestamp }, { db }] = await Promise.all([
        import('firebase/firestore'),
        import('../lib/firebase'),
      ]);

      const path = 'contactMessages';
      await addDoc(collection(db, path), {
        name: trimmedName,
        email: trimmedEmail,
        department: formData.department,
        message: enrichedMessage,
        createdAt: serverTimestamp()
      });

      // Fire non-blocking instant email notification via Web3Forms (Firestore remains primary archive)
      const importMetaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
      const web3FormsKey =
        importMetaEnv?.VITE_WEB3FORMS_KEY || 'a2edf45e-115f-4231-9907-24b0e83bc5b9';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `Yeni Danışma Talebi (${formData.department}) — Resen Legal`,
          from_name: 'Resen Legal Website',
          replyto: trimmedEmail,
          name: trimmedName,
          email: trimmedEmail,
          department: formData.department,
          phone: trimmedPhone || '-',
          country: trimmedCountry || '-',
          message: trimmedMessage
        })
      })
        .then((res) => {
          if (!res.ok) {
            console.warn('Web3Forms notification returned non-OK status:', res.status);
          }
        })
        .catch((err) => {
          console.warn('Web3Forms notification failed (Firestore archive succeeded):', err);
        });

      (window as any).gtag?.('event', 'contact_form_submit', {
        page_path: window.location.pathname
      });

      setSuccessMessage(t('form.success'));

      setFormData({
        name: '',
        email: '',
        phone: '',
        country: '',
        department: SERVICES[0].title.en,
        message: ''
      });
      setConsentAccepted(false);

      // Clear success message after 8 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 8000);
    } catch (error: any) {
      console.error("Form submission error details:", {
        code: error.code,
        message: error.message,
        details: error.details,
        stack: error.stack,
        formData: { ...formData, message: formData.message.substring(0, 20) + '...' }
      });

      if (error.code === "permission-denied" || error.message?.includes("permission-denied")) {
        setErrorMessage(t('form.errorPermission'));
      } else {
        setErrorMessage(t('form.errorUnexpected') + (error.message || "Unknown error"));
      }

      try {
        const { handleFirestoreError, OperationType } = await import('../lib/firebase');
        handleFirestoreError(error, OperationType.CREATE, 'contactMessages');
      } catch (e) {
        // Logged but not re-thrown to avoid crashing UI
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        lang={isTr ? 'tr' : 'en'}
        className={`scroll-mt-24 ${standalonePage ? 'py-16 md:py-20' : 'py-24'} bg-brand-offwhite text-brand-navy relative overflow-hidden transition-colors duration-300`}
      >
        {/* Decorative background circle */}
        <div className="absolute -bottom-24 inset-inline-end-[-6rem] w-96 h-96 border border-brand-navy/5 rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20">
            <div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 0.8 }}
                viewport={{ once: true }}
                className="text-xs uppercase tracking-[0.4em] font-medium text-brand-gold mb-6"
              >
                {t('form.getInTouch')}
              </motion.div>
              <h2
                className={`${standalonePage ? 'text-3xl md:text-5xl' : 'text-4xl md:text-6xl'} font-serif mb-8 leading-tight text-brand-navy`}
              >
                {t('form.title')}
              </h2>

              <div className="space-y-8 mt-10">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 rounded-sm border border-theme-border flex items-center justify-center text-brand-gold bg-bg-deep shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-brand-navy/60 text-xs uppercase tracking-widest mb-1">{t('form.offices')}</div>
                    <address className="not-italic font-light leading-relaxed">
                      Türkiye
                      <span className="text-brand-navy/45 mx-1.5">·</span>
                      <span className="text-brand-navy/60 text-sm">
                        {isTr
                          ? 'İngiltere ve yurt dışından erişilebilir'
                          : 'Accessible from the UK & abroad'}
                      </span>
                    </address>
                  </div>
                </div>

                <a
                  href="mailto:info@resenlegal.com"
                  className="flex items-start gap-6 group hover:text-brand-gold transition-colors duration-300"
                >
                  <div className="w-12 h-12 rounded-sm border border-theme-border flex items-center justify-center text-brand-gold bg-bg-deep group-hover:border-brand-gold/50 group-hover:bg-brand-gold/5 transition-all shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-brand-navy/60 text-xs uppercase tracking-widest mb-1 group-hover:text-brand-gold/70">
                      {t('form.emailCorrespondence')}
                    </div>
                    <div className="font-light border-b border-transparent group-hover:border-brand-gold/30">
                      info@resenlegal.com
                    </div>
                  </div>
                </a>

                {showWhatsApp && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppClick}
                    className="group flex items-start gap-6 hover:text-brand-gold transition-colors duration-300"
                  >
                    <div className="w-12 h-12 rounded-sm border border-theme-border flex items-center justify-center text-brand-gold bg-bg-deep group-hover:border-brand-gold/50 group-hover:bg-brand-gold/5 transition-all shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-brand-navy/60 text-xs uppercase tracking-widest mb-1 group-hover:text-brand-gold/70 transition-colors">
                        WHATSAPP
                      </div>
                      <div className="font-light inline-flex items-center gap-1.5 border-b border-transparent group-hover:border-brand-gold/30 transition-colors">
                        <span>@resenlegal</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-brand-navy/45 group-hover:text-brand-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                      <p className="text-xs text-brand-navy/55 mt-1 font-light">
                        {isTr
                          ? 'İlk değerlendirme ve randevu için doğrudan yazın'
                          : 'Direct message for initial inquiries'}
                      </p>
                    </div>
                  </a>
                )}
              </div>

              {standalonePage && (
                <div className="mt-10 bg-[#faf9f5] border border-brand-navy/10 border-l-[3px] border-l-brand-gold rounded-[4px] p-5 max-w-md">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold mb-2">
                    {isTr ? 'DANIŞMANLIK BİLGİLENDİRMESİ' : 'CONSULTATION FEE NOTICE'}
                  </div>
                  <p className="text-[13.5px] leading-[1.7] text-[#1B2220] font-light">
                    {isTr
                      ? 'Hukuki danışmanlık hizmetlerimiz ücrete tabi olup kapsam ve ücret randevu öncesinde teyit edilir.'
                      : 'We charge for legal consultations. The scope and fee are confirmed in advance before your appointment.'}
                  </p>
                </div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card-bg p-8 sm:p-10 rounded-sm text-brand-navy border border-theme-border shadow-2xl"
            >
              <form className="space-y-6" onSubmit={handleSubmit}>
                <AnimatePresence mode="wait">
                  {errorMessage && (
                    <motion.div
                      key="error-message"
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="p-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-sm"
                    >
                      {errorMessage}
                    </motion.div>
                  )}
                  {successMessage && (
                    <motion.div
                      key="success-message"
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-sm space-y-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{successMessage}</span>
                      </div>
                      {showWhatsApp && (
                        <div className="pt-2 border-t border-green-200/80 flex items-center justify-between flex-wrap gap-2 text-xs text-brand-navy/80">
                          <span>
                            {isTr
                              ? 'Dilerseniz WhatsApp üzerinden de hızlıca ulaşabilirsiniz:'
                              : 'Prefer a faster reply? You may also reach us on WhatsApp:'}
                          </span>
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={handleWhatsAppClick}
                            className="inline-flex items-center gap-1.5 font-semibold text-brand-navy hover:text-brand-gold underline underline-offset-2 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-brand-gold" />
                            <span>WhatsApp (@resenlegal)</span>
                          </a>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="form-name-input"
                      className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                    >
                      {t('form.name')}
                    </label>
                    <input
                      id="form-name-input"
                      required
                      type="text"
                      placeholder={isTr ? 'Adınız Soyadınız' : 'Jane Doe'}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light placeholder:text-gray-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="form-email-input"
                      className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                    >
                      {t('form.email')}
                    </label>
                    <input
                      id="form-email-input"
                      required
                      type="email"
                      placeholder="jane@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="form-phone-input"
                      className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                    >
                      {isTr ? 'Telefon / WhatsApp (İsteğe Bağlı)' : 'Phone / WhatsApp (Optional)'}
                    </label>
                    <input
                      id="form-phone-input"
                      type="tel"
                      placeholder={isTr ? '+90 5XX XXX XX XX' : '+44 7XXX XXXXXX'}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light placeholder:text-gray-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="form-country-input"
                      className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                    >
                      {isTr ? 'Ülke (İsteğe Bağlı)' : 'Country (Optional)'}
                    </label>
                    <input
                      id="form-country-input"
                      type="text"
                      placeholder={isTr ? 'Türkiye, Birleşik Krallık...' : 'Turkey, United Kingdom...'}
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-department"
                    className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                  >
                    {t('form.legalDepartment')}
                  </label>
                  <div className="relative">
                    <select
                      id="contact-department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light appearance-none text-brand-navy"
                    >
                      {SERVICES.map((service) => (
                        <option key={service.id} value={service.title.en} className="bg-white">
                          {getTranslation(service.title, i18n.language)}
                        </option>
                      ))}
                      <option value="Other Matter" className="bg-white">
                        {t('form.otherMatter')}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="form-message-input"
                    className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-navy"
                  >
                    {t('form.message')}
                  </label>
                  <textarea
                    id="form-message-input"
                    required
                    rows={4}
                    placeholder={t('form.messagePlaceholder')}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full border-b border-theme-border py-3 bg-transparent focus:border-brand-gold outline-none transition-all font-light resize-none placeholder:text-gray-400"
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <input
                    id="contact-kvkk-consent"
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-brand-navy rounded-sm border-theme-border cursor-pointer shrink-0"
                  />
                  <label
                    htmlFor="contact-kvkk-consent"
                    className="text-xs text-brand-navy/75 leading-relaxed font-light"
                  >
                    {isTr ? (
                      <>
                        Kişisel verilerimin işlenmesine ilişkin{' '}
                        <button
                          type="button"
                          onClick={() => setShowLegalModal(true)}
                          className="underline decoration-brand-gold/60 underline-offset-2 text-brand-navy font-medium hover:text-brand-gold transition-colors"
                        >
                          Aydınlatma Metni
                        </button>
                        &apos;ni okudum, onaylıyorum.
                      </>
                    ) : (
                      <>
                        I have read and accept the{' '}
                        <button
                          type="button"
                          onClick={() => setShowLegalModal(true)}
                          className="underline decoration-brand-gold/60 underline-offset-2 text-brand-navy font-medium hover:text-brand-gold transition-colors"
                        >
                          Data Protection Notice
                        </button>
                        .
                      </>
                    )}
                  </label>
                </div>

                <button
                  disabled={isSubmitting}
                  className="w-full bg-brand-gold text-white font-bold uppercase tracking-[0.2em] py-5 mt-4 hover:bg-brand-gold/90 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? t('common.processing') : t('form.submit')}
                  {!isSubmitting && <Send className="w-4 h-4" />}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      <LegalModal
        isOpen={showLegalModal}
        onClose={() => setShowLegalModal(false)}
        title={t('legal.dataProtection.title')}
        content={t('legal.dataProtection.content')}
      />
    </>
  );
}
