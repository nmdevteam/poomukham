import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { AdminPortal } from './components/AdminPortal';
import { CampHeroBanner } from './components/CampHeroBanner';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { RegistrationForm } from './components/RegistrationForm';
import { RegistrationSuccessPass } from './components/RegistrationSuccessPass';
import { TopBar } from './components/TopBar';
import { UiverseLoader } from './components/UiverseLoader';
import { DEFAULT_BANNER_CONFIG, DEFAULT_DEPARTMENTS } from './data/defaults';
import { TRANSLATIONS } from './i18n/translations';
import { getSavedLanguageCookie, setLanguageCookie } from './lib/languageCookie';
import { LandingPage } from './pages/LandingPage';
import { subscribeCampSettings } from './services/campService';
import type { CampSettings, Language, RegistrationRecord } from './types/medicamp';

const SITE_ORIGIN = 'https://poomukham.org';
const SOCIAL_PREVIEW_IMAGE_URL = `${SITE_ORIGIN}/assets/poomukham-social-preview.png`;

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function RouteMetadataSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });

    const canonicalUrl = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', canonicalUrl);
    }

    let title = 'Poomukham Charitable Trust – Kochannur, Kerala';
    let description =
      'Official site of Poomukham Charitable Trust, Kochannur, Thrissur, Kerala. Register online for free community medical camps and explore trust updates.';
    let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    if (pathname.startsWith('/medical-camp/admin')) {
      title = 'Medical Camp Admin Portal – Poomukham Charitable Trust';
      description = 'Authorized administration portal for Poomukham Charitable Trust medical camps.';
      robots = 'noindex, nofollow';
    } else if (pathname.startsWith('/medical-camp/registration')) {
      title = 'Free Medical Camp Registration – Poomukham Charitable Trust';
      description =
        'Register online for the free Poomukham - Malankara Medical Mission Joint Mega Medical Camp in Kochannur on Sunday, January 10, 2027. Get your PKM-XXXX QR pass instantly.';
    }

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);
    setMetaTag('name', 'googlebot', robots);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', SOCIAL_PREVIEW_IMAGE_URL);
    setMetaTag('property', 'og:image:secure_url', SOCIAL_PREVIEW_IMAGE_URL);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:url', canonicalUrl);
    setMetaTag('name', 'twitter:image', SOCIAL_PREVIEW_IMAGE_URL);
  }, [pathname]);

  return null;
}

interface PortalShellProps {
  language: Language;
  onSelectLanguage: (language: Language) => void;
  routeMode: 'registration' | 'admin';
  settings: CampSettings;
}

function MedicalCampPortalShell({
  language,
  onSelectLanguage,
  routeMode,
  settings,
}: PortalShellProps) {
  const [completedRecord, setCompletedRecord] = useState<RegistrationRecord | null>(null);
  const copy = TRANSLATIONS[language];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopBar language={language} routeMode={routeMode} />

      <main className="flex-1">
        {routeMode === 'admin' ? (
          <AdminPortal language={language} settings={settings} />
        ) : completedRecord ? (
          <RegistrationSuccessPass
            record={completedRecord}
            banner={settings.banner}
            language={language}
            onRegisterAnother={() => {
              setCompletedRecord(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            <CampHeroBanner banner={settings.banner} language={language} />
            <RegistrationForm
              language={language}
              departments={settings.departments}
              onRegistrationComplete={(record) => {
                setCompletedRecord(record);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="font-semibold text-slate-900">
              {language === 'ml' ? 'പൂമുഖം ചാരിറ്റബിൾ ട്രസ്റ്റ്' : 'Poomukham Charitable Trust'} ·{' '}
              {copy.footer.note}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{copy.footer.privacyLine}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="font-medium text-slate-700 underline underline-offset-4 hover:text-slate-950"
            >
              {language === 'ml' ? 'ഹോം' : 'Home'}
            </Link>
            {routeMode === 'admin' && (
              <Link
                to="/medical-camp/registration"
                className="font-medium text-slate-700 underline underline-offset-4 hover:text-slate-950"
              >
                {copy.nav.backToRegistration}
              </Link>
            )}

            {/* Footer Language Switcher (cookie-persisted) */}
            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#123D2B]" aria-hidden="true" />
              <div
                role="group"
                aria-label="Language selection"
                className="inline-flex overflow-hidden rounded-md border border-slate-300 bg-slate-50 p-0.5"
              >
                <button
                  type="button"
                  data-testid="portal-footer-lang-ml"
                  aria-pressed={language === 'ml'}
                  onClick={() => onSelectLanguage('ml')}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                    language === 'ml'
                      ? 'rounded-sm bg-[#123D2B] text-white'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  മലയാളം
                </button>
                <button
                  type="button"
                  data-testid="portal-footer-lang-en"
                  aria-pressed={language === 'en'}
                  onClick={() => onSelectLanguage('en')}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                    language === 'en'
                      ? 'rounded-sm bg-[#123D2B] text-white'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [savedCookieLang] = useState<Language | null>(() => getSavedLanguageCookie());
  const [language, setLanguage] = useState<Language>(() => savedCookieLang ?? 'ml');
  const [showLanguageModal, setShowLanguageModal] = useState<boolean>(() => !savedCookieLang);

  const [settings, setSettings] = useState<CampSettings>({
    banner: DEFAULT_BANNER_CONFIG,
    departments: DEFAULT_DEPARTMENTS,
    hasLiveBanner: false,
    announcements: [],
  });
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let settingsReady = false;
    let minDelayDone = false;

    const tryFinishLoading = () => {
      if (settingsReady && minDelayDone) {
        setInitialLoading(false);
      }
    };

    const minTimer = window.setTimeout(() => {
      minDelayDone = true;
      tryFinishLoading();
    }, 600);

    const maxTimer = window.setTimeout(() => {
      setInitialLoading(false);
    }, 1800);

    const unsubscribe = subscribeCampSettings((next) => {
      setSettings(next);
      settingsReady = true;
      tryFinishLoading();
    });

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      unsubscribe();
    };
  }, []);

  const handleSelectLanguage = (nextLang: Language) => {
    setLanguage(nextLang);
    setLanguageCookie(nextLang);
    setShowLanguageModal(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {initialLoading && (
          <motion.div
            key="app-initial-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-50"
          >
            <UiverseLoader fullscreen size="lg" label="Poomukham Charitable Trust" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* First-visit Language Selection Modal (saved in cookie) */}
      <LanguageSelectorModal
        open={!initialLoading && showLanguageModal}
        onSelectLanguage={handleSelectLanguage}
      />

      <BrowserRouter>
        <RouteMetadataSync />
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                settings={settings}
                language={language}
                onSelectLanguage={handleSelectLanguage}
              />
            }
          />
          <Route
            path="/medical-camp/registration"
            element={
              <MedicalCampPortalShell
                language={language}
                onSelectLanguage={handleSelectLanguage}
                routeMode="registration"
                settings={settings}
              />
            }
          />
          <Route
            path="/medical-camp/admin"
            element={
              <MedicalCampPortalShell
                language={language}
                onSelectLanguage={handleSelectLanguage}
                routeMode="admin"
                settings={settings}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
